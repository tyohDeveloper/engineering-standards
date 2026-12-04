from fixture_tool.digest import digest_segments


def test_segmented_digest_equals_whole_digest() -> None:
    whole = digest_segments([b"abcdef"])
    assert digest_segments([b"ab", b"cd", b"ef"]) == whole
    assert whole == "bef57ec7f53a6d40beb640a780a639c83bc29ac8a9816f1fc6c5c6dcd93c4721"
