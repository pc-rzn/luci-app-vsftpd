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

## Подключение apk-репозитория (x86_64)

Фид публикуется в ветке `repo`. Чтобы устройство само забирало обновления через `apk upgrade`:

1. Установите публичный ключ подписи:

        curl -sL -o /etc/apk/keys/luci-app-vsftpd.pem \
            https://raw.githubusercontent.com/pc-rzn/luci-app-vsftpd/repo/keys/public-key.pem

2. Добавьте фид в `/etc/apk/repositories.d/customfeeds.list`:

        https://raw.githubusercontent.com/pc-rzn/luci-app-vsftpd/repo/x86_64/custom/packages.adb

3. Обновитесь:

        apk update
        apk upgrade

## Install (OpenWrt apk)

wget -O /etc/apk/keys/luci-app-vsftpd.pem https://raw.githubusercontent.com/pc-rzn/luci-app-vsftpd/repo/repo/aarch64_generic/custom/luci-app-vsftpd.pem
echo https://raw.githubusercontent.com/pc-rzn/luci-app-vsftpd/repo/repo/aarch64_generic/custom/packages.adb > /etc/apk/repositories.d/custom.list   # если фид ещё не прописан
apk update && apk add luci-app-vsftpd
