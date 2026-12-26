import pytest

from app.repositories.supabase_job_repository import SupabaseJobRepository
from app.repositories.supabase_prediction_repository import SupabasePredictionRepository


@pytest.mark.parametrize("repository", [SupabaseJobRepository, SupabasePredictionRepository])
def test_new_supabase_secret_uses_apikey_header(repository):
    instance = repository("https://example.supabase.co", "sb_secret_test")
    assert instance._headers["apikey"] == "sb_secret_test"
    assert "Authorization" not in instance._headers


@pytest.mark.parametrize("repository", [SupabaseJobRepository, SupabasePredictionRepository])
def test_legacy_supabase_key_keeps_bearer_header(repository):
    instance = repository("https://example.supabase.co", "legacy-test")
    assert instance._headers["Authorization"] == "Bearer legacy-test"
