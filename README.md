# luci-app-vsftpd (OpenWrt)

Веб-интерфейс LuCI для FTP-сервера vsftpd (с поддержкой TLS) для OpenWrt
с пакетным менеджером apk (OpenWrt 24.10+/25.12+).

## Установка из apk-репозитория (armv8/aarch64)

Фид публикуется в ветке `repo`. Устройство будет само забирать обновления
через `apk upgrade`.

1. Установите публичный ключ подписи:

        wget -O /etc/apk/keys/luci-app-vsftpd.pem \
            https://raw.githubusercontent.com/pc-rzn/luci-app-vsftpd/repo/repo/aarch64_generic/custom/luci-app-vsftpd.pem

2. Добавьте фид в `/etc/apk/repositories.d/customfeeds.list` (строкой,
   а не перезаписью файла):

        echo "https://raw.githubusercontent.com/pc-rzn/luci-app-vsftpd/repo/repo/aarch64_generic/custom/packages.adb" >> /etc/apk/repositories.d/customfeeds.list

3. Установите пакет:

        apk update
        apk add luci-app-vsftpd

Затем: LuCI → Services → Vsftpd.

Для других архитектур (x86_64 и т. д.) пакетов в фиде нет — соберите
из исходников (см. ниже) и создайте аналогичный каталог в ветке `repo`.

## Ручная установка (без фида)

Скопируйте apk на устройство и установите без проверки подписи
(например, для разовой проверки):

    scp luci-app-vsftpd-*.apk vsftpd-tls-*.apk root@<IP>:/tmp/
    ssh root@<IP> apk add --allow-untrusted /tmp/vsftpd-tls-*.apk /tmp/luci-app-vsftpd-*.apk

## Сборка из исходников

`src/` содержит пакет для интеграции в OpenWrt SDK:

1. Скачайте SDK для вашей платформы с downloads.openwrt.org.
2. Скопируйте каталог пакета: `cp -r src <sdk>/package/luci-app-vsftpd`.
3. Соберите: `make package/luci-app-vsftpd/compile V=s`
4. Готовый apk: `bin/packages/<arch>/custom/luci-app-vsftpd-*.apk`.

Сборка подписывает пакет вашим ключом (`key-build` / `private-key.pem`,
см. документацию OpenWrt по подписи apk). Файл `key-build.pub` — мой
публичный ключ; при собственной сборке замените его на свой.

## Обновление фида (для владельца репозитория)

После сборки нового apk:

    cd <sdk>
    mkdir -p /tmp/feed/repo/aarch64_generic/custom
    cp bin/packages/aarch64_generic/custom/*.apk /tmp/feed/repo/aarch64_generic/custom/
    cd /tmp/feed/repo/aarch64_generic/custom
    <sdk>/staging_dir/host/bin/apk mkndx --root <sdk> --keys-dir <sdk> \
        --sign <sdk>/private-key.pem --output packages.adb *.apk

Затем скопируйте apk и `packages.adb` в каталог
`repo/aarch64_generic/custom/` ветки `repo` и закоммитьте.
