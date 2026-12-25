@echo off
set PY=python
REM 如需指定解释器，将上一行改为对应 python.exe 的绝对路径
set LOG=%TEMP%\sam_install.log
echo ===== START %date% %time% ===== > "%LOG%"

echo --- [1/5] torch torchvision (tsinghua) --- >> "%LOG%"
"%PY%" -m pip install --no-input torch torchvision -i https://pypi.tuna.tsinghua.edu.cn/simple >> "%LOG%" 2>&1
echo torch_exit=%ERRORLEVEL% >> "%LOG%"

echo --- [2/5] other deps (tsinghua) --- >> "%LOG%"
"%PY%" -m pip install --no-input opencv-python pillow numpy fastapi uvicorn python-multipart ftfy regex tqdm -i https://pypi.tuna.tsinghua.edu.cn/simple >> "%LOG%" 2>&1
echo deps_exit=%ERRORLEVEL% >> "%LOG%"

echo --- [3/5] MobileSAM (git) --- >> "%LOG%"
"%PY%" -m pip install --no-input "git+https://github.com/ChaoningZhang/MobileSAM.git" >> "%LOG%" 2>&1
echo msam_exit=%ERRORLEVEL% >> "%LOG%"

echo --- [4/5] openai CLIP (git) --- >> "%LOG%"
"%PY%" -m pip install --no-input "git+https://github.com/openai/CLIP.git" >> "%LOG%" 2>&1
echo clip_exit=%ERRORLEVEL% >> "%LOG%"

echo --- [5/5] verify imports --- >> "%LOG%"
"%PY%" -c "import torch, torchvision, cv2, fastapi, mobile_sam, clip; print('ALL_DEPS_OK')" >> "%LOG%" 2>&1
echo verify_exit=%ERRORLEVEL% >> "%LOG%"

echo DONE >> "%LOG%"
echo %date% %time% >> "%LOG%"
