# Bizim Telefoncu · yedekler

Bu depo **gizli (private)** olmalı: müşteri bilgileri içerir.

Her gece `telefoncu-yedek.json` dosyası güncellenir. Eski günlerin hâli Git geçmişinde durur
(GitHub'da dosyaya tıklayıp "History").

Geri yükleme: boş bir panel sunucusuna
`POST <API_ADRESI>/api/geri-yukle` (başlık `x-kurulum-kodu`, gövde: bu dosya).
