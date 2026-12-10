from pathlib import Path
import os,shutil,subprocess
root=Path.cwd();deps=Path('/var/lib/command-centre-pete/dependencies/contract-pros-frontend/node_modules')
shutil.copytree(deps,root/'node_modules',symlinks=True)
node=Path('/opt/command-centre-pete/node-path').read_text().strip()
os.environ.update(NEXT_TELEMETRY_DISABLED='1',NODE_OPTIONS='--max-old-space-size=2048 --v8-pool-size=2',RAYON_NUM_THREADS='2',UV_THREADPOOL_SIZE='2',CIRCLE_NODE_TOTAL='2')
nextjs=str(root/'node_modules/next/dist/bin/next')
subprocess.run([node,nextjs,'build','--webpack'],check=True,timeout=115)
os.execv(node,[node,nextjs,'start','--hostname','127.0.0.1','--port','38765'])
