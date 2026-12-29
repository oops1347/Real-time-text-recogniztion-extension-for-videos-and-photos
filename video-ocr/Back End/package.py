import importlib.metadata
import subprocess
import sys
import paddlex

from packaging.utils import canonicalize_name

installed = {
    canonicalize_name(dist.metadata["Name"])
    for dist in importlib.metadata.distributions()
    if dist.metadata["Name"]
}
dependencies = paddlex.utils.deps.BASE_DEP_SPECS.keys()
command = [
    sys.executable,
    "-m", "PyInstaller",
    "--name", "VideoOCR",
    "--onedir",
    "--clean",
    "--distpath", r"C:\OCR\dist",
    "--workpath", r"C:\OCR\build",
    "--collect-data", "paddlex",
    "--collect-data", "paddleocr",
    "--collect-binaries", "paddle",
    "--collect-binaries", "nvidia",
    "--collect-submodules", "uvicorn",
    "--copy-metadata", "paddlex",
    "--copy-metadata", "paddleocr",
    "--copy-metadata", "python-multipart",
]
for dependency in dependencies:
    if canonicalize_name(dependency) in installed:
        command.extend(["--copy-metadata", dependency])
command.append("ocr.py")
subprocess.run(command, check=True)