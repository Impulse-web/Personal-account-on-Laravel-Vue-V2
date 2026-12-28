Сборка предыдущего проекта личного кабинета на Laravel 13 + VUE 3 с добавлением чата в реальном времени с Laravel Reverb.

## Настройка окружения
- Larvel 13
- VUE3
- Node.js (v22.22.2)
- PHP 8.3

1.  Настройте файл `.env` с вашими переменными (база данных, ключи).
2.  Выполните миграции: `php artisan migrate`.
3.  Запустите сервер Laravel: `php artisan serve`.
4.  В другом терминале запустите сборку фронтенда: `npm run dev`.
5.  Запустите WebSocket-сервер для обмена сообщениями в реальном времени `php artisan reverb:start --debug`

## Структура проекта
- `app/Events/` - События Broadcast
- `app/Models/` - Модели проекта (`User`)
- `app/Http/Controllers/` - Контроллеры проекта (`AuthController`)
- `resources/views/` — Blade-представления (часть Laravel);
- `resources/js/` — компоненты Vue, роутеры, сервисы (axios для API);
- `database/migrations/` — схемы баз данных;
- `public/` — статические ресурсы.


## Описание проекта
Простой, личный кабинет на Laravel 13 + VUE3. 
Авторизация по токенам Sanctum.
Изменение данных: имя, почта, телефон, дата рождения, о себе, фото профиля.
Так же доавился Real Time Chat на Laravel Reverb для обмена сообщениями в реальном времени. 

## Доступы к проекту

Доступ 1:
Логин: test@mail.ru
Пароль: password

Доступ 2:
Логин: user_1@mail.ru
Пароль: 123456