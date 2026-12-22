# Plazma online — кабинет покупателя

Адаптивный прототип для отслеживания заявки на товары. Покупатель может сравнить свой запрос с предложением поставщика, проверить цены и сроки отгрузки, скачать счёт в PDF.

По умолчанию подобрано 9 из 10 позиций на **131 786 ₽**. Цена десятой позиции ещё неизвестна, поэтому итог может измениться. В меню **«Демо»** можно пройти путь от получения заявки до полного подбора. Статус оплаты показан отдельно.

## Локальный запуск

Понадобится Node.js 22.18 или новее в ветке 22. Выполните в корне проекта эти команды.

```bash
npx -y npm@11.21.3 ci
npm run dev
```

Откройте [localhost:3000](http://localhost:3000).

## Запуск в Docker

```bash
docker compose -p plazma-online -f compose.yaml up -d --build
```

Откройте [localhost:8539](http://localhost:8539).

## Реализация

Next.js собирает статический сайт, TypeScript проверяет структуру данных. Для интерфейса использованы Tailwind CSS и shadcn/ui. Zustand хранит выбранный этап и фильтр товаров.

Данные загружаются из локального JSON. Бэкенд и база данных не нужны. Все реквизиты вымышлены, счета не предназначены для оплаты.

При разработке, тестировании и подготовке документации использован OpenAI Codex.

## Публикация и CI/CD

**Демо** — [https://prisma.expim-test.ru](https://prisma.expim-test.ru).

### Сборка и публикация образа

Dockerfile устанавливает зависимости в `node:22-bookworm-slim` через `npx -y npm@11.21.3 ci --no-audit`. Команда `npm run build` запускает `next build --webpack` с `output: "export"`. В образ `nginx:stable-alpine` копируются `nginx.conf` и статические файлы из `out/` в `/usr/share/nginx/html`. Nginx раздаёт сайт на порту 80.

- **Dev** — при пуше в `dev` [Dev Stage Checks](.github/workflows/dev-checks.yml) параллельно запускает ESLint и Prettier в одной задаче, `tsc --noEmit` и Vitest (`npm test`) в другой. Тесты проверяют четыре сценария заявки, суммы, счета, статус оплаты и сброс фильтра. После успеха обеих задач образ получает теги `dev` и `dev-<SHA>`.
- **Release** — при публикации GitHub Release или ручном запуске [Deploy](.github/workflows/release-deploy.yml) сразу собирает образ с тегами `latest` и `release-<SHA>`. Отдельных проверок кода и тестов в этом workflow нет.

Оба workflow выполняют `docker login`, собирают образ через Buildx и публикуют его в Container Registry. На VPS используется тег с полным SHA коммита.

### Деплой на VPS

GitHub Actions создаёт `DEPLOY_DIR` через SSH и копирует туда файлы по SCP. Системный Nginx проксирует запросы на локальный порт контейнера.

| Окружение | Домен | Адрес на VPS | Compose | Конфигурация Nginx на VPS |
| --- | --- | --- | --- | --- |
| `dev` | `prisma-dev.expim-test.ru` | `127.0.0.1:8540` | `docker-compose.dev.yml` | `nginx.dev.conf` |
| `release` | `prisma.expim-test.ru` | `127.0.0.1:8539` | `docker-compose.yml` | `deploy-prisma.conf` |

SSH-скрипт создаёт `.env` с `REGISTRY_URL`, `REGISTRY_REPO` и вычисленным `IMAGE_TAG`, входит в реестр, выполняет `docker pull` и пересоздаёт сервис `cabinet` через `docker compose up -d --force-recreate`.

Затем `curl` проверяет `/` по локальному HTTP-адресу. Если после 15 повторов запрос не проходит, workflow выводит состояние контейнеров и последние 50 строк журнала `cabinet` и завершается с ошибкой.

После успешной проверки скрипт устанавливает конфигурацию в `/etc/nginx/conf.d/`, выполняет `nginx -t` и `systemctl reload nginx`. При ошибке он откатывает изменение файла. Если файл уже содержит `ssl_certificate`, скрипт выполняет только `nginx -t`, сохраняя настройки HTTPS.

### Первое развёртывание

1. Направьте домен на VPS, откройте порты 80 и 443. Установите Docker с Compose v2, Nginx, curl с поддержкой `--retry-all-errors` и Certbot с плагином Nginx. Пользователю SSH нужны доступ к Docker, запись в каталог деплоя и `sudo` без пароля для команд из workflow.
2. В **Settings → Environments** на GitHub создайте нужные окружения (`dev`, `release`) и задайте Secrets для каждого.
   - `REGISTRY_URL` — хост реестра без схемы, `REGISTRY_REPO` — путь к образу без хоста и тега.
   - `REGISTRY_USER`, `REGISTRY_TOKEN` — пользователь и токен с правами на публикацию и скачивание образа.
   - `SSH_HOST`, `SSH_USER`, `SSH_KEY` — адрес VPS, пользователь и закрытый ключ. Добавьте соответствующий открытый ключ в `~/.ssh/authorized_keys` пользователя на VPS.
   - `DEPLOY_DIR` — абсолютный путь на VPS. Используйте разные каталоги для двух окружений, чтобы у каждого был свой `.env`.
3. Опубликуйте GitHub Release или выберите **Actions → Deploy → Run workflow** для релизного окружения. Для dev отправьте коммит в ветку `dev`. Дождитесь успешного деплоя и проверьте доступность домена по HTTP.
4. Для HTTPS один раз запустите [Certbot](https://eff-certbot.readthedocs.io/en/stable/using.html#nginx) на VPS вручную. Для dev подставьте домен из таблицы.

   ```bash
   sudo certbot --nginx -d prisma.expim-test.ru --redirect
   curl -I https://prisma.expim-test.ru/
   ```
