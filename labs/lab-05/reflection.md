# Lab 5 Reflection

## 1. What happens between clicking "Post" on the message wall and seeing the message appear?

When someone types a message and clicks Post, the website sends the message to the server. The server receives it and saves it in the database so it doesn't disappear when the website is closed or restarted. After saving it, the server sends the information back to the website, and the browser shows the new message on the page. This allows messages to stay saved even after restarting the server.

## 2. One thing in your own app that runs in the browser but should not be trusted there, and why

One thing in my app that runs in the browser but shouldn't be trusted is the message someone types before posting it. Someone could try to change the message or send something they shouldn't through the browser. That's why the server needs to check the information before saving it to the database instead of just trusting whatever the browser sends.

## 3. What did the large site's teardown suggest about how big systems are assembled?

The Amazon teardown showed me that a website is made up of a lot of different parts working together. Even loading one page can involve hundreds of requests to different services. Some of the requests seemed to be related to ads, tracking, and collecting information. I didn't realize how much was happening behind the scenes just from opening a website.
