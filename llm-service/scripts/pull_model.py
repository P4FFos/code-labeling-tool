import shutil  # file operations
import subprocess  # run bash operations
import sys
import urllib.request  # python pre-installed URL handling


# Model to pull and the local Ollama server address
MODEL = "qwen2.5-coder:7b"
OLLAMA_URL = "http://localhost:11434"
# Minimum Python version required to run this script
MIN_PYTHON = (3, 8) 


def error(msg: str) -> None:
    # Function to print a formatted error message and terminate the process
    print(f"  [xx] {msg}")
    sys.exit(1)


def header(msg: str) -> None:
    # Function to print a section header
    print(f"\n{msg}")


def check_python_version() -> None:
    # Function to check the interpreter meets the minimum version requirement
    # Raises an exception if the running Python version is older than MIN_PYTHON
    if sys.version_info < MIN_PYTHON:
        error(
            f"Python {MIN_PYTHON[0]}.{MIN_PYTHON[1]} + required, "
            f"you have {sys.version_info.major}.{sys.version_info.minor}"
        )


def check_ollama_installed() -> str:
    # Function to locate and return the ollama binary on the system path
    path = shutil.which("ollama")
    if not path:
        error(
            "Ollama was not located.\n     Download it at: https://ollama.com/download"
        )
    return path


def get_ollama_version(ollama_bin: str) -> str:
    # Function to Retrieve the installed ollama version string

    # Returns version string or "unknown" on failure
    try:
        # Runs "ollama --version" and returns its output
        result = subprocess.run(
            [ollama_bin, "--version"], capture_output=True, text=True, timeout=5
        )
        return result.stdout.strip() or result.stderr.strip()
    except Exception:
        return "unknown"


def is_server_running() -> bool:
    # Function to check whether the local Ollama server is reachable
    try:
        urllib.request.urlopen(OLLAMA_URL, timeout=3)
        return True
    except Exception:
        return False


def is_model_pulled(ollama_bin: str) -> bool:
    # Function to check whether MODEL is already present
    try:
        # Runs "ollama list" and searches its output for the model name
        result = subprocess.run(
            [ollama_bin, "list"], capture_output=True, text=True, timeout=10
        )
        return MODEL in result.stdout
    except Exception:
        return False


def pull_model(ollama_bin: str) -> None:
    # Function to download MODEL from the Ollama registry
    try:
        # Uses Popen so the pull progress is printed in real time
        process = subprocess.Popen(
            [ollama_bin, "pull", MODEL], stdout=sys.stdout, stderr=sys.stderr
        )
        process.wait()
        if process.returncode != 0:
            error(f"'ollama pull {MODEL}' exited with code {process.returncode}.")
    except KeyboardInterrupt:
        error("Pull cancelled.")


def main() -> None:
    # Check Python interpreter is correct version
    header("Checking python version...")
    check_python_version()
    print(f"Python {sys.version_info.major}.{sys.version_info.minor} — ok")

    # Locate Ollama and display its version
    header("Checking if ollama already installed...")
    ollama_bin = check_ollama_installed()
    version = get_ollama_version(ollama_bin)
    print(f"Ollama {version} found at path: {ollama_bin}")

    # Skip the model pull if the model is already pulled
    header("Checking if model is already pulled...")
    if is_model_pulled(ollama_bin):
        print(f"Model '{MODEL}' already present.")
        print(
            "To re-pull model: ollama rm " + MODEL + " && python scripts/pull_model.py"
        )
        print()
        return

    # Pull the model and stream progress to stdout
    header(f"Pulling model: {MODEL}...")
    pull_model(ollama_bin)

    # Confirm the model is listed after the pull is done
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
