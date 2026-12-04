import socket


def test_reaches_the_network() -> None:
    socket.create_connection(("example.com", 80), timeout=1)
