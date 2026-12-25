# VPN 实验纯命令配置（2026版，XY=227，按顺序复制粘贴）

> 依据 `Lab8_vpn_2026_kong_eve.unl` 与《2026VPN考核》更新：并非只改 IP。R1 的 SSH 改为 `local`（用户名大小写不敏感），R3 改用 `local-case`（用户名区分大小写），SW2 每口 `maximum 2`。2026 新地址与新改动未在实机复测的预期见文末各节，以现场回显为准。

## 0. 清理（仅当设备有旧配置时，R1、R2、R3、R4、SW1、SW2 逐台执行）

```ios
enable
write erase
reload
```

## 1. hostname

### R1

```ios
enable
configure terminal
hostname R1
end
```

### R2

```ios
enable
configure terminal
hostname R2
end
```

### R3

```ios
enable
configure terminal
hostname R3
end
```

### R4

```ios
enable
configure terminal
hostname R4
end
```

### SW1

```ios
enable
configure terminal
hostname SW1
end
```

### SW2

```ios
enable
configure terminal
hostname SW2
end
```

## 2. interface IP

### 2.1 R1

```ios
enable
configure terminal
interface Ethernet0/0
 ip address 10.20.227.1 255.255.0.0
 no shutdown
exit
interface Serial1/0
 ip address 201.33.44.1 255.255.255.252
 no shutdown
exit
end
```

### 2.2 R2

```ios
enable
configure terminal
interface Serial1/0
 ip address 201.33.44.2 255.255.255.252
 no shutdown
exit
interface Serial1/1
 ip address 201.33.45.1 255.255.255.252
 no shutdown
exit
interface Serial1/2
 ip address 201.33.46.1 255.255.255.252
 no shutdown
exit
end
```

### 2.3 R3

```ios
enable
configure terminal
interface Ethernet0/0
 ip address 172.16.228.1 255.255.255.0
 no shutdown
exit
interface Serial1/1
 ip address 201.33.45.2 255.255.255.252
 no shutdown
exit
end
```

### 2.4 R4

```ios
enable
configure terminal
interface Ethernet0/0
 ip address 172.16.229.1 255.255.255.0
 no shutdown
exit
interface Serial1/0
 ip address 201.33.46.2 255.255.255.252
 no shutdown
exit
end
```

### 2.5 SW1

```ios
enable
configure terminal
interface Vlan1
 ip address 10.20.227.2 255.255.0.0
 no shutdown
exit
end
```

### 2.6 Win（XP cmd）

```bat
netsh interface ip set address name="Local Area Connection" static 10.20.227.10 255.255.0.0 10.20.227.1 1
```

### 2.7 PC3（XP cmd）

```bat
netsh interface ip set address name="Local Area Connection" static 172.16.229.10 255.255.255.0 172.16.229.1 1
```

### 2.8 PC1（VPCS）

```text
set pcname PC1
ip 10.20.227.11/16 10.20.227.1
```

### 2.9 PC2（VPCS）

```text
set pcname PC2
ip 172.16.228.10/24 172.16.228.1
```

## 3. ip route

### 3.1 R1

```ios
enable
configure terminal
ip route 0.0.0.0 0.0.0.0 201.33.44.2
end
```

### 3.2 R3

```ios
enable
configure terminal
ip route 0.0.0.0 0.0.0.0 201.33.45.1
end
```

### 3.3 R4

```ios
enable
configure terminal
ip route 0.0.0.0 0.0.0.0 201.33.46.1
end
```

### 3.4 SW1

```ios
enable
configure terminal
ip default-gateway 10.20.227.1
end
```

### 3.5 R2

无命令：不加任何静态路由、默认路由或私网路由。

## 4. 连通性（安全配置之前）

### 4.1 查看接口和路由

**R1、R2、R3、R4**

```ios
show ip interface brief
show ip route
```

**SW1**

```ios
show ip interface brief
show running-config | include default-gateway
```

**Win、PC3（cmd）**

```bat
ipconfig /all
```

**PC1、PC2（VPCS）**

```text
show ip
```

### 4.2 基线测试

**Win（cmd）**

```bat
ping 10.20.227.1
ping 10.20.227.2
ping 10.20.227.11
ping 201.33.44.1
ping 201.33.44.2
ping 172.16.228.10
ping 172.16.229.10
```

**PC1（VPCS）**

```text
ping 10.20.227.1
ping 10.20.227.2
ping 10.20.227.10
ping 172.16.228.10
ping 172.16.229.10
```

**PC2（VPCS）**

```text
ping 172.16.228.1
ping 201.33.45.2
ping 201.33.45.1
ping 10.20.227.10
ping 10.20.227.11
ping 172.16.229.10
```

**PC3（cmd）**

```bat
ping 172.16.229.1
ping 201.33.46.2
ping 201.33.46.1
ping 10.20.227.10
ping 10.20.227.11
ping 172.16.228.10
```

**R1**

```ios
ping 201.33.44.2
ping 201.33.45.1
ping 201.33.45.2
ping 201.33.46.1
ping 201.33.46.2
ping 172.16.228.1
```

**R2**

```ios
ping 201.33.44.1
ping 201.33.45.2
ping 201.33.46.2
```

### 4.3 此时连通性效果

应通：Win、PC1 到 `10.20.227.1`、`10.20.227.2` 及互相之间；Win、PC1 到 `201.33.44.1`；PC2 到 `172.16.228.1`、`201.33.45.2`；PC3 到 `172.16.229.1`、`201.33.46.2`；R1、R2、R3、R4 之间用公网地址互 ping 全通。

应不通：Win、PC1 到 `201.33.44.2` 及其他公网口；PC2 到 `201.33.45.1` 及其他网段；PC3 到 `201.33.46.1` 及其他网段；R1 用 `10.20.227.1` 源到 `172.16.228.1`、`172.16.229.1`；Win/PC1 与 PC2、PC3 之间，PC2 与 PC3 之间，全部私网跨站点互访。

## 5. 安全配置

### 5.1 IPsec VPN：R1

```ios
enable
configure terminal
crypto isakmp policy 10
 encr aes 256
 hash sha
 authentication pre-share
 group 2
 lifetime 3600
exit
crypto isakmp key HqB1Key2026 address 201.33.45.2
crypto isakmp key HqB2Key2026 address 201.33.46.2
crypto ipsec transform-set TS-AES-SHA esp-aes 256 esp-sha-hmac
 mode tunnel
exit
access-list 110 permit ip 10.20.0.0 0.0.255.255 172.16.228.0 0.0.0.255
access-list 120 permit ip 10.20.0.0 0.0.255.255 172.16.229.0 0.0.0.255
crypto map VPNMAP 10 ipsec-isakmp
 set peer 201.33.45.2
 set transform-set TS-AES-SHA
 set pfs group2
 set security-association lifetime seconds 3600
 match address 110
exit
crypto map VPNMAP 20 ipsec-isakmp
 set peer 201.33.46.2
 set transform-set TS-AES-SHA
 set pfs group2
 set security-association lifetime seconds 3600
 match address 120
exit
interface Serial1/0
 crypto map VPNMAP
exit
end
```

### 5.2 IPsec VPN：R3

```ios
enable
configure terminal
crypto isakmp policy 10
 encr aes 256
 hash sha
 authentication pre-share
 group 2
 lifetime 3600
exit
crypto isakmp key HqB1Key2026 address 201.33.44.1
crypto ipsec transform-set TS-AES-SHA esp-aes 256 esp-sha-hmac
 mode tunnel
exit
access-list 110 permit ip 172.16.228.0 0.0.0.255 10.20.0.0 0.0.255.255
crypto map VPNMAP 10 ipsec-isakmp
 set peer 201.33.44.1
 set transform-set TS-AES-SHA
 set pfs group2
 set security-association lifetime seconds 3600
 match address 110
exit
interface Serial1/1
 crypto map VPNMAP
exit
end
```

### 5.3 IPsec VPN：R4

```ios
enable
configure terminal
crypto isakmp policy 10
 encr aes 256
 hash sha
 authentication pre-share
 group 2
 lifetime 3600
exit
crypto isakmp key HqB2Key2026 address 201.33.44.1
crypto ipsec transform-set TS-AES-SHA esp-aes 256 esp-sha-hmac
 mode tunnel
exit
access-list 110 permit ip 172.16.229.0 0.0.0.255 10.20.0.0 0.0.255.255
crypto map VPNMAP 10 ipsec-isakmp
 set peer 201.33.44.1
 set transform-set TS-AES-SHA
 set pfs group2
 set security-association lifetime seconds 3600
 match address 110
exit
interface Serial1/0
 crypto map VPNMAP
exit
end
```

### 5.4 R1：HTTP local AAA + SSH local AAA（admin1 / wzuwzu，2026版）

```ios
enable
configure terminal
ip domain-name lab.local
username admin1 privilege 15 secret wzuwzu
aaa new-model
aaa authentication login HTTP-AUTH local
aaa authentication login SSH-AUTH local
aaa authorization exec default local
ip http server
ip http authentication aaa login-authentication HTTP-AUTH
crypto key generate rsa modulus 1024
ip ssh version 2
line vty 0 4
 login authentication SSH-AUTH
 transport input ssh
exit
end
```

### 5.5 R3：VTY 源限制 + SSH/TELNET 本地 local-case 认证（admin2 / wzuwzu，2026版）

```ios
enable
configure terminal
ip domain-name lab.local
aaa new-model
username admin2 privilege 15 secret wzuwzu
aaa authentication login VTY-AUTH local-case
aaa authorization exec default local
access-list 10 permit 10.20.0.0 0.0.255.255
access-list 10 permit 172.16.228.0 0.0.0.255
crypto key generate rsa modulus 1024
ip ssh version 2
line vty 0 4
 login authentication VTY-AUTH
 access-class 10 in
 transport input telnet ssh
exit
end
```

### 5.6 SW1：只允许 Win 的 SSH（admin / wzuwzu）

```ios
enable
configure terminal
ip domain-name lab.local
username admin privilege 15 secret wzuwzu
access-list 10 permit 10.20.227.10
crypto key generate rsa modulus 1024
ip ssh version 2
line vty 0 4
 login local
 access-class 10 in
 transport input ssh
exit
end
```

### 5.7 SW2：e0/0～e0/2 端口安全（每口 maximum 2，2026版）

```ios
enable
configure terminal
interface Ethernet0/0
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky
 switchport port-security violation shutdown
 no shutdown
exit
interface Ethernet0/1
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky
 switchport port-security violation shutdown
 no shutdown
exit
interface Ethernet0/2
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky
 switchport port-security violation shutdown
 no shutdown
exit
end
```

## 6. 安全配置完成后的效果

### 6.1 触发流量

**Win（cmd）**

```bat
ping 172.16.228.10
ping 172.16.229.10
```

**PC1（VPCS）**

```text
ping 172.16.228.10
ping 172.16.229.10
```

**PC2（VPCS）**

```text
ping 10.20.227.10
ping 10.20.227.11
```

**PC3（cmd）**

```bat
ping 10.20.227.10
ping 10.20.227.11
```

**R1**

```ios
ping 172.16.228.1 source Ethernet0/0
ping 172.16.229.1 source Ethernet0/0
```

**R4（同时触发 SW2 粘滞 MAC 学习）**

```ios
ping 172.16.229.10
```

### 6.2 VPN 状态查看

**R1**

```ios
show crypto isakmp sa
show crypto ipsec sa
show crypto session
```

**R3**

```ios
show crypto isakmp sa
show crypto ipsec sa
show crypto session
```

**R4**

```ios
show crypto isakmp sa
show crypto ipsec sa
show crypto session
```

**R2**

```ios
show ip route
```

预期：R1 两条隧道、R3 和 R4 各一条，均为 `QM_IDLE` / `UP-ACTIVE`，encaps/decaps 计数非零且两端互为镜像；Win/PC1 ↔ PC2、PC3 通，Win/PC1 ping PC2 回包 TTL=62、ping PC3 回包 TTL=126，PC2 ↔ PC3 仍不通；R2 仍只有三条直连 `/30`。

### 6.3 R1 HTTP / SSH 状态

**R1**

```ios
show ssh
show users
```

**Win（cmd，预期失败）**

```bat
telnet 10.20.227.1
```

预期（2026版）：`show ssh` / `show users` 在 Win 登录期间可见 `admin1` 的 vty 会话。Win 浏览器 `http://10.20.227.1` 用 `admin1 / wzuwzu` 登录成功，进入 R1 Home Page，可进 `/level/15/exec/-`（依赖 §5.4 的 `aaa authorization exec default local`）。Win PuTTY SSH `admin1@10.20.227.1` 成功进入 `R1#`；2026版 SSH 用 `local`，用户名大小写不敏感，`Admin1@10.20.227.1` 配同一密码**预计也成功**（旧版 `local-case` 时失败），密码大小写写错或错误密码应失败；HTTP 的 `Admin1` 在旧版 `local` 实测可进。`telnet 10.20.227.1` 失败。这些预期中 HTTP 成功与 telnet 拒绝有旧版同镜像实测依据，改为 2026 地址及 SSH `local` 后尚未在新拓扑复测。

### 6.4 R3 VTY 状态

**R3**

```ios
show users
```

**Win（cmd，预期成功）**

```bat
telnet 172.16.228.1
```

**PC3（cmd，预期失败）**

```bat
telnet 201.33.45.2
```

预期（2026版）：R3 使用 `local-case`，Win PuTTY SSH `admin2@172.16.228.1` 配 `wzuwzu` 成功进入 `R3#`；Win `telnet 172.16.228.1` 输入 `admin2 / wzuwzu` 成功；仅用户名大小写不同的 `Admin2` 应认证失败，错误密码也失败（密码仍区分大小写）。PC3 的 SSH/telnet `201.33.45.2` 失败（源地址不在 ACL 10）；Win 登录期间 R3 `show users` 可见 `vty 0 admin2`。R3 新的 `local-case` AAA 写法按 IOS 机制预期，尚未在 2026 新拓扑实跑；若 `Admin2` 能登录，检查是否误用了旧版 `login local` 或 `local`。

### 6.5 SW1 SSH 状态

**SW1**

```ios
show ssh
show users
```

**Win（cmd，预期失败）**

```bat
telnet 10.20.227.2
```

**R1（预期被拒）**

```ios
ssh -l admin 10.20.227.2
```

预期：Win PuTTY `admin@10.20.227.2` / `wzuwzu` 成功进入 `SW1#`；Win telnet 失败；R1 源 `10.20.227.1` SSH 被拒（`% Connection refused by remote host`）。

### 6.6 SW2 端口安全状态

**SW2**

```ios
show port-security
show port-security address
show port-security interface Ethernet0/0
show port-security interface Ethernet0/1
show port-security interface Ethernet0/2
```

预期（2026版 `maximum 2`）：`Et0/0` `Secure-up`、Sticky = R4 的 MAC（旧版实测参考 `aabb.cc00.7000`）、Current **1/2**；`Et0/1` `Secure-up`、Sticky = PC3 的 MAC（旧版实测参考 `5000.0002.0000`）、Current **1/2**；`Et0/2` `Secure-up`、Current **0/2**、无 Sticky（未接线，正常）。PC3 `ping 172.16.229.1`、`ping 10.20.227.10` 正常。

2026版每口允许 2 个源 MAC，只有同一口出现**第 3 个不同源 MAC**才超过 `maximum 2` 触发 `Secure-shutdown` / err-disabled 并增加 Violation；旧版 `maximum 1` 时第二个新 MAC 就违规。因此只把 PC3 单独换成另一台设备，只是多占一个名额，不保证触发违规；违规测试是可选的破坏性测试，需额外源 MAC，未做则记录“未执行”。上表正常状态计数为按配置预期，2026 新拓扑尚未实跑，MAC 以现场输出为准。
