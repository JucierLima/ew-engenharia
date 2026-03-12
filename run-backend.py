import subprocess
import sys
import os

os.chdir('backend')
subprocess.run([sys.executable, '-m', 'uvicorn', 'server:app', '--host', '0.0.0.0', '--port', '8001', '--reload'])

