FROM php:8.4-fpm-alpine

# Install Moodle 5.3 LTS required system & PHP extensions
# Syarat minimum catatan rilis 5.3: PHP 8.3 atau 8.4 (64-bit, ekstensi sodium, max_input_vars >= 5000)
RUN apk add --no-cache \
    bash \
    curl \
    git \
    icu-data-full \
    icu-dev \
    libjpeg-turbo-dev \
    libpng-dev \
    libwebp-dev \
    freetype-dev \
    libxml2-dev \
    libzip-dev \
    libsodium-dev \
    postgresql-dev \
    oniguruma-dev \
    unzip \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j$(nproc) \
        gd \
        intl \
        mbstring \
        opcache \
        pdo_pgsql \
        pgsql \
        soap \
        sodium \
        xml \
        zip \
        exif

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
