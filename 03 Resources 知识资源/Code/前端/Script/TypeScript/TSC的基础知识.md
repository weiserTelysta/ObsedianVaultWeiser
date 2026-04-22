# TSC TypeScript编译器
###### 下载
`npm install -g typescript`
下载typescript编译器
###### 检查
`tsc hello.ts`
# 基础类型
`string`
`number`
`boolean`
**数组**
以number为元素的数组类型可以写成`number[]`，也有写成`Array <number>`的 。
`string[]` 是一个字符串数组
**any**
any是一个特殊类型，当不需要某个特定的值产生类型检查错误时，可以使用它。
## 变量类型注释
const、var、let 声明变量时，可以选择添加类名
`let myName: string = "Alice";`
但是这不是必须的，TS能自己推断出类型。
# 函数
## 参数类型注解
声明函数的时候，可以在每个参数后面假设类型注解
```
function greet(name: string) {
console.log("Hello, " + name.toUpperCase() + "!!");
}
```
###### 可选类型
对象类型可以指定他们部分或全部的属性是可选的
```
function printName(obj: { first: string; last?: string }) {
// ...
}
// Both OK
printName({ first: "Bob" });
printName({ first: "Alice", last: "Alisson" });
```
###### 联合类型
TS允许使用各种运算符从现有的类型中构建新的类型。
可以编写一个对字符串或者数字进行操作的函数
```
function printId(id: number | string) {
console.log("Your ID is: " + id);
}
// OK
printId(101);
// OK
printId("202");
// Error
printId({ myID: 22342 });
Argument of type '{ myID: number; }' is not assignable to parameter of type 'string | number'.
```