# luci-app-vsftpd (OpenWrt)

Веб-интерфейс LuCI для FTP-сервера vsftpd и собранный пакет vsftpd для OpenWrt.

## Собранные пакеты

См. раздел Releases: пакеты для **x86_64, musl** (OpenWrt 25.12+, пакетный менеджер apk).

## Установка

Скопируйте apk на устройство (scp /tmp/*.apk root@<IP>:/tmp/) и выполните на нём:

    apk add --allow-untrusted /tmp/vsftpd-*.apk /tmp/luci-app-vsftpd-*.apk

Затем: LuCI → Services → Vsftpd.

## Сборка из исходников

`src/` содержит пакет для интеграции в OpenWrt SDK: скопируйте каталог в
`package/` вашего SDK и выполните `make package/luci-app-vsftpd/compile`.
