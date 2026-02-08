###### 连接dockerhub
打开Docker Desktop图形界面，进入Settings-> Resources-> WSL Integration 。检查自己的发行版，把开关打开。最后Apply & Restart。
###### root权限的守护进程问题
赋予自己权限
```
sudo usermod -aG docker $USER
```
让权限生效
```
newgrp docker
```
这时候再使用命令查看docker列表。
```
docker ps
```
就可以看到了一排标题，获得操控Docker的最高权限。