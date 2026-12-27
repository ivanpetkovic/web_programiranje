# Browser–server komunikacija kao osovina predavanja

U kursu od 12 predavanja po 90 minuta studenti sa OOP i algoritamskim predznanjem prate postepeni razvoj male aplikacije. Razumevanje browser–server komunikacije ima prednost nad prvobitnim rasporedom sa tri nedelje TypeScript-a: osnovni TS je poželjan, ali može ustupiti mesto komunikaciji ako vreme nije dovoljno. Ova odluka čuva prostor za objašnjenje preduslova pre pitanja; vežbe su van trenutnog obima, a pregledne teme mogu biti obrađene odvojeno od aplikacije.

Predavanja koriste pripremljene demonstracije, pitalice i obrazloženja odluka; konkretno programiranje pripada vežbama. Sve identifikovane teme iz uporednih kurseva treba kratko pomenuti, dok se okvirima kao što su React i Next.js objašnjava svrha bez njihove upotrebe u primeru. Primer koristi vanilla browser JS i ugrađene Node.js mogućnosti; PostgreSQL radi u Dockeru, uz prethodno SQL znanje studenata.

Obim se posle toga sužavao na 10 časova po 90 minuta, sa 35 minuta za odgovore i diskusiju. Taj broj više nije merodavan: `kursevi/web_programiranje/kurs.json` ima 12 tema (`trajanjeTema`), i dalje po 90 minuta, od toga 35 za diskusiju. Prioritet komunikacije nad tri teme TypeScript-a ostaje. Raspored tema je u tom dokumentu. Nastavni okvir je u `docs/kurs.md`.

Izmena od 27.12.2026: umesto PostgreSQL-a u Dockeru koristi se SQLite, koji dolazi uz Node. PostgreSQL i Docker su dodatak za samostalni rad.
