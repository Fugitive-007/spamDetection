import re
import string

import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from nltk.tokenize import word_tokenize

_stemmer = PorterStemmer()
_stop_words: set[str] | None = None


def ensure_nltk_data() -> None:
    for resource in ("stopwords", "punkt", "punkt_tab"):
        try:
            if resource == "stopwords":
                stopwords.words("english")
            else:
                nltk.data.find(f"tokenizers/{resource}")
        except LookupError:
            nltk.download(resource, quiet=True)


def _get_stop_words() -> set[str]:
    global _stop_words
    if _stop_words is None:
        ensure_nltk_data()
        _stop_words = set(stopwords.words("english"))
    return _stop_words


def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", " ", text)
    text = re.sub(r"\d+", " ", text)
    text = text.translate(str.maketrans("", "", string.punctuation))
    text = re.sub(r"\s+", " ", text).strip()
    return text


def preprocess_text(text: str) -> str:
    ensure_nltk_data()
    cleaned = clean_text(text)
    tokens = word_tokenize(cleaned)
    stop = _get_stop_words()
    stemmed = [_stemmer.stem(token) for token in tokens if token not in stop and len(token) > 1]
    return " ".join(stemmed)
