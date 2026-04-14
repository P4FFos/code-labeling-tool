import shutil  # file operations
import subprocess  # run bash operations
import sys
import urllib.request  # python pre-installed URL handling

MODEL = "codellama:7b-instruct"
OLLAMA_URL = "http://localhost:11434"
MIN_PYTHON = (3, 8)


def error(msg: str) -> None:
    print(f"  [xx] {msg}")
    sys.exit(1)


def header(msg: str) -> None:
    print(f"\n{msg}")


def check_python_version() -> None:
    if sys.version_info < MIN_PYTHON:
        error(
            f"Python {MIN_PYTHON[0]}.{MIN_PYTHON[1]} + required, "
            f"you have {sys.version_info.major}.{sys.version_info.minor}"
        )


def check_ollama_installed() -> str:
    path = shutil.which("ollama")
    if not path:
        error(
            "Ollama was not located.\n     Download it at: https://ollama.com/download"
        )
    return path


def get_ollama_version(ollama_bin: str) -> str:
    try:
        result = subprocess.run(
            [ollama_bin, "--version"], capture_output=True, text=True, timeout=5
        )
        return result.stdout.strip() or result.stderr.strip()
    except Exception:
        return "unknown"


def is_server_running() -> bool:
    try:
        urllib.request.urlopen(OLLAMA_URL, timeout=3)
        return True
    except Exception:
        return False


def is_model_pulled(ollama_bin: str) -> bool:
    try:
        result = subprocess.run(
            [ollama_bin, "list"], capture_output=True, text=True, timeout=10
        )
        return MODEL in result.stdout
    except Exception:
        return False


def pull_model(ollama_bin: str) -> None:
    try:
        process = subprocess.Popen(
            [ollama_bin, "pull", MODEL], stdout=sys.stdout, stderr=sys.stderr
        )
        process.wait()
        if process.returncode != 0:
            error(f"'ollama pull {MODEL}' exited with code {process.returncode}.")
    except KeyboardInterrupt:
        error("Pull cancelled.")


def main() -> None:
    header("Checking python version...")
    check_python_version()
    print(f"Python {sys.version_info.major}.{sys.version_info.minor} — ok")

    header("Checking if ollama already installed...")
    ollama_bin = check_ollama_installed()
    version = get_ollama_version(ollama_bin)
    print(f"Ollama {version} found at path: {ollama_bin}")

    header("Checking if model is already pulled...")
    if is_model_pulled(ollama_bin):
        print(f"Model '{MODEL}' already present.")
        print(
            "To re-pull model: ollama rm " + MODEL + " && python scripts/pull_model.py"
        )
        print()
        return

    header(f"Pulling model: {MODEL}...")
    pull_model(ollama_bin)

    header("Verifying model is listed...")
    if not is_model_pulled(ollama_bin):
        error(
            f"Pull seemed to complete but '{MODEL}' not found in 'ollama list'.\n"
            f"     Try manually: ollama pull {MODEL}"
        )
    print(f"Model '{MODEL}' listed — ok")

    print()
    print("=" * 52)
    print("Done.")
    print(f"Model stored in Ollama's data directory (outside this repo).")
    print(f"Start using it: ollama run {MODEL}")
    print("=" * 52)
    print()


if __name__ == "__main__":
    main()
