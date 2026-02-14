@echo off
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote remove origin
git remote add origin https://github.com/adrian08041/cafe-mania-clone.git
git push -u origin main
