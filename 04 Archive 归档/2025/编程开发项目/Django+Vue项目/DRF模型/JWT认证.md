# 下载
`pip install pyjwt`
# 使用
```
import jwt
import time
from django.conf import settings

def generate_jwt(user):
	timestamp = time.time() + 60*60*24*7
	# 因为jwt.encode返回的是bytes数据类型，因此需要decode解码为str类型
	jwt.encode({"userid":user.pk,"exp":timestamp},seetings.SECRET_KEY.decode('utf-8'))
```