@echo off
git reset >nul 2>&1
git remote remove origin >nul 2>&1
git remote add origin https://github.com/adrian08041/cafe-mania-clone.git
git checkout -b main
git add .
git commit -m "Initial commit w/ .gitignore"
git push -u origin main
