"""Windows primitives for the profiles §2.2.1 reference model (LockFileEx).

The lock file is opened with CreateFileW, sharing read, write and delete, and a
non-inheritable handle; the lock is an exclusive, non-blocking LockFileEx on
byte 0. Identity is the volume serial number and 128-bit file ID from
GetFileInformationByHandleEx(FileIdInfo). Handles are wrapped as C runtime file
descriptors so that the shared model closes them with os.close.
"""
import ctypes
import msvcrt
import os
from ctypes import wintypes

k32 = ctypes.WinDLL("kernel32", use_last_error=True)

GENERIC_READ, GENERIC_WRITE = 0x80000000, 0x40000000
FILE_READ_ATTRIBUTES, FILE_LIST_DIRECTORY = 0x80, 0x1
SHARE_RW, SHARE_DELETE = 0x1 | 0x2, 0x4
CREATE_NEW, OPEN_EXISTING, OPEN_ALWAYS = 1, 3, 4
FILE_ATTRIBUTE_NORMAL, FILE_FLAG_BACKUP_SEMANTICS = 0x80, 0x02000000
LOCKFILE_FAIL_IMMEDIATELY, LOCKFILE_EXCLUSIVE_LOCK = 0x1, 0x2
FILE_ID_INFO_CLASS = 18
INVALID = wintypes.HANDLE(-1).value

ERROR_FILE_NOT_FOUND, ERROR_PATH_NOT_FOUND, ERROR_ACCESS_DENIED = 2, 3, 5
ERROR_SHARING_VIOLATION, ERROR_LOCK_VIOLATION, ERROR_FILE_EXISTS, ERROR_DELETE_PENDING = 32, 33, 80, 303
MISSING = (ERROR_FILE_NOT_FOUND, ERROR_PATH_NOT_FOUND)
BEING_DELETED = (ERROR_ACCESS_DENIED, ERROR_DELETE_PENDING)


class OVERLAPPED(ctypes.Structure):
    _fields_ = [("Internal", ctypes.c_size_t), ("InternalHigh", ctypes.c_size_t),
                ("Offset", wintypes.DWORD), ("OffsetHigh", wintypes.DWORD), ("hEvent", wintypes.HANDLE)]


class FILE_ID_INFO(ctypes.Structure):
    _fields_ = [("VolumeSerialNumber", ctypes.c_ulonglong), ("FileId", ctypes.c_ubyte * 16)]


k32.CreateFileW.restype = wintypes.HANDLE
k32.CreateFileW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD, wintypes.LPVOID,
                            wintypes.DWORD, wintypes.DWORD, wintypes.HANDLE]
k32.LockFileEx.argtypes = [wintypes.HANDLE, wintypes.DWORD, wintypes.DWORD, wintypes.DWORD,
                           wintypes.DWORD, ctypes.POINTER(OVERLAPPED)]
k32.UnlockFileEx.argtypes = [wintypes.HANDLE, wintypes.DWORD, wintypes.DWORD, wintypes.DWORD,
                             ctypes.POINTER(OVERLAPPED)]
k32.GetFileInformationByHandleEx.argtypes = [wintypes.HANDLE, ctypes.c_int, wintypes.LPVOID, wintypes.DWORD]
k32.CloseHandle.argtypes = [wintypes.HANDLE]
for f in (k32.LockFileEx, k32.UnlockFileEx, k32.GetFileInformationByHandleEx, k32.CloseHandle):
    f.restype = wintypes.BOOL


class Gone(FileNotFoundError):
    """Path missing, or the file or directory is being deleted."""


def _create(path, access, share, disposition, flags=FILE_ATTRIBUTE_NORMAL):
    # A NULL SECURITY_ATTRIBUTES gives a non-inheritable handle.
    h = k32.CreateFileW(path, access, share, None, disposition, flags, None)
    if h == INVALID:
        code = ctypes.get_last_error()
        if code in MISSING or code in BEING_DELETED:
            raise Gone(code, "missing or being deleted", path)
        if code == ERROR_FILE_EXISTS:
            raise FileExistsError(code, "exists", path)
        raise ctypes.WinError(code)
    return h


def open_lock(path, create, exclusive=False):
    disposition = CREATE_NEW if exclusive else (OPEN_ALWAYS if create else OPEN_EXISTING)
    h = _create(path, GENERIC_READ | GENERIC_WRITE, SHARE_RW | SHARE_DELETE, disposition)
    return msvcrt.open_osfhandle(h, os.O_RDWR)


def open_shared_read(path):
    """Open a file for reading with read, write and delete sharing, so a lock holder can still delete it.

    Python's open() omits FILE_SHARE_DELETE, so an unlocked reader would make the holder's delete fail
    with a sharing violation (found by the stress test on windows-latest).
    """
    h = _create(path, GENERIC_READ, SHARE_RW | SHARE_DELETE, OPEN_EXISTING)
    return os.fdopen(msvcrt.open_osfhandle(h, os.O_RDONLY), "r")


def try_lock(fd):
    ov = OVERLAPPED()
    if k32.LockFileEx(msvcrt.get_osfhandle(fd), LOCKFILE_EXCLUSIVE_LOCK | LOCKFILE_FAIL_IMMEDIATELY, 0, 1, 0, ctypes.byref(ov)):
        return True
    code = ctypes.get_last_error()
    if code == ERROR_LOCK_VIOLATION:
        return False
    raise ctypes.WinError(code)


def unlock(fd):
    ov = OVERLAPPED()
    if not k32.UnlockFileEx(msvcrt.get_osfhandle(fd), 0, 1, 0, ctypes.byref(ov)):
        raise ctypes.WinError(ctypes.get_last_error())


def handle_id(h):
    info = FILE_ID_INFO()
    if not k32.GetFileInformationByHandleEx(h, FILE_ID_INFO_CLASS, ctypes.byref(info), ctypes.sizeof(info)):
        raise ctypes.WinError(ctypes.get_last_error())
    return info.VolumeSerialNumber, bytes(info.FileId)


def fd_id(fd):
    return handle_id(msvcrt.get_osfhandle(fd))


def path_id(path):
    """Identity of the file or directory now at the path, or None if missing or being deleted."""
    try:
        h = _create(path, FILE_READ_ATTRIBUTES, SHARE_RW | SHARE_DELETE, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS)
    except Gone:
        return None
    try:
        return handle_id(h)
    finally:
        k32.CloseHandle(h)


def open_directory(path):
    """Hold a directory open without FILE_SHARE_DELETE, so it cannot be removed or renamed.

    A directory that another process has open for deletion (RemoveDirectoryW holds DELETE
    access) refuses this open with ERROR_SHARING_VIOLATION; it is reported as Gone, and
    cleanup moves on, as for a missing directory.
    """
    try:
        return _create(path, FILE_LIST_DIRECTORY | FILE_READ_ATTRIBUTES, SHARE_RW, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS)
    except PermissionError as error:
        if error.winerror == ERROR_SHARING_VIOLATION:
            raise Gone(error.winerror, "directory being removed", path) from error
        raise


def close_handle(h):
    k32.CloseHandle(h)
