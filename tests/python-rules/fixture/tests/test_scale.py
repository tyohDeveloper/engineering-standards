from fixture_tool.scale import scale_factors


def test_scale_factors_multiplies_each_entry() -> None:
    assert scale_factors({"a": 2.0}, 3.0) == {"a": 6.0}
