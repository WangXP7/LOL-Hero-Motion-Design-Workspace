@echo off
setlocal
pushd "%~dp0"
python -B -X utf8 yiqi_bridge.py
if errorlevel 1 pause
popd
