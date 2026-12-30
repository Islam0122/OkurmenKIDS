"""Local settings for capturing the showcase: the LMS's development settings
on a throwaway SQLite file. Never used by the LMS itself."""
import os

os.environ.setdefault("EMAIL_HOST_USER", "demo@example.invalid")
os.environ.setdefault("EMAIL_HOST_PASSWORD", "unused")
os.environ.setdefault("TRAINING_PORTAL_ORIGINS", "http://localhost:5174")

from config.settings.development import *  # noqa: E402,F401,F403

DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": os.environ["SHOWCASE_DB"],
                         "OPTIONS": {"timeout": 30}}}
EMAIL_BACKEND = "django.core.mail.backends.dummy.EmailBackend"
REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"] = {  # noqa: F405
    k: "100000/hour" for k in REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"]}  # noqa: F405
