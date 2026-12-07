FROM php:8.2-apache

# 1. Instala extensões do PHP e ferramentas de sistema necessárias (zip, unzip)
RUN apt-get update && apt-get install -y \
    libzip-dev \
    zip \
    unzip \
    && docker-php-ext-install pdo pdo_mysql zip

# 2. Ativa o módulo rewrite do Apache
RUN a2enmod rewrite

# 3. Copia o Composer da imagem oficial
COPY --from=composer:latest /usr/bin/composer /usr/local/bin/composer

# 4. Copia a nossa configuração personalizada do Apache
COPY .docker/php/000-default.conf /etc/apache2/sites-available/000-default.conf

# 5. Ajusta as permissões
RUN chown -R www-data:www-data /var/www/html

WORKDIR /var/www/html
