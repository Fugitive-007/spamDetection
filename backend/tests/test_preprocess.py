from app.ml.preprocess import clean_text, preprocess_text


def test_clean_text_lowercases_and_strips_urls():
    result = clean_text("Visit HTTP://EXAMPLE.com NOW 123")
    assert "http" not in result
    assert result.islower() or "visit" in result


def test_preprocess_text_returns_stemmed_tokens():
    result = preprocess_text("Running runners quickly testing messages.")
    assert isinstance(result, str)
    assert len(result) > 0
    assert "running" not in result.split()
    assert "run" in result.split()
