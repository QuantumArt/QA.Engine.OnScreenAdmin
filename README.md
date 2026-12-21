# Introduction 
API + клиентское приложение для работы сайтов на основе виджетной платформы в режиме Onscreen.

# Getting Started
API является консолидированным, т.е. может работать с любой базой (кастомер-кодом) в рамках одной QP.
QP, к которому подключено приложение, определяется настройками конфигурационного сервиса в appsettings.json.
Для сборки нужен .NET SDK 10 (`global.json`) и Node.js 24. Перед первой сборкой в `QA.Engine.OnScreenAdmin.Web` выполните `npm ci`.
Локальная сборка клиента: `npm run build:dev`. Production-сборка: `npm run build:prod`.
Зависимости проверяются командами `npm audit` и `npm audit --omit=dev`.