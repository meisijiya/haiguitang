# 狗蛋空间 API文档


**简介**:狗蛋空间 API文档


**HOST**:http://localhost:8080/api


**联系人**:


**Version**:1.0


**接口路径**:/api/v3/api-docs/default


[TOC]


# haiguitang-controller


## getStaticInfo

**接口地址**:`/api/haiguitang/static`


**请求方式**:`GET`

**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


暂无


**响应状态**:


| 状态码 | 说明 | schema             |
| ------ | ---- | ------------------ |
| 200    | OK   | BaseResponseObject |


**响应参数**:


| 参数名称 | 参数说明 | 类型           | schema         |
| -------- | -------- | -------------- | -------------- |
| code     |          | integer(int32) | integer(int32) |
| message  |          | string         |                |
| data     |          | string         |                |


**响应示例**:

```javascript
{
	"code": 0,
	"message": "",
	"data": {}
}
```


## getHistoryInfo


**接口地址**:`/api/haiguitang/history`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


暂无


**响应状态**:


| 状态码 | 说明 | schema             |
| ------ | ---- | ------------------ |
| 200    | OK   | BaseResponseObject |


**响应参数**:


| 参数名称 | 参数说明 | 类型           | schema         |
| -------- | -------- | -------------- | -------------- |
| code     |          | integer(int32) | integer(int32) |
| message  |          | string         |                |
| data     |          | string         |                |

**响应示例**:

```javascript
{
	"code": 0,
	"message": "",
	"data": {}
}
```