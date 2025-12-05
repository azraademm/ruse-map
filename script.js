document.addEventListener('DOMContentLoaded', function() {

    // Настройка на картата
    const map = L.map('map').setView([43.8356, 25.9653], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const colors = {
        "Препълнени контейнери, боклуци около коша":"green",
        "Боклуци по река Дунав":"red",
        "Боклуци натрупани на едно място, около площадки, блокове и др.":"blue"
    };

    let pollutionPoints = JSON.parse(localStorage.getItem("pollutionPoints")) || [];
    let tempMarker = null;
    let tempLatLng = null;

    // Зареждане на съществуващи точки
    function loadPoints(){
        const now = Date.now();
        pollutionPoints = pollutionPoints.filter(p => now - p.timestamp <= 24*60*60*1000);
        localStorage.setItem("pollutionPoints", JSON.stringify(pollutionPoints));

        pollutionPoints.forEach(p => {
            let popup = `<b>Тип:</b> ${p.type}<br><b>Описание:</b> ${p.description}`;
            if(p.imageUrl) popup += `<br><img src="${p.imageUrl}" width="150"/>`;
            popup += `<br><button class="deleteBtn">Премахни</button>`;

            const marker = L.circleMarker([p.lat,p.lng], {color: colors[p.type], radius: 8, fillOpacity:0.8}).addTo(map);
            marker.bindPopup(popup);

            marker.on('popupopen', function(){
                const btn = document.querySelector(".deleteBtn");
                if(btn) btn.onclick = function(){
                    map.removeLayer(marker);
                    pollutionPoints = pollutionPoints.filter(pp => !(pp.lat===p.lat && pp.lng===p.lng && pp.timestamp===p.timestamp));
                    localStorage.setItem("pollutionPoints", JSON.stringify(pollutionPoints));
                }
            });
        });
    }

    // Временен маркер при клик
    map.on('click', function(e){
        if(tempMarker) map.removeLayer(tempMarker);
        tempLatLng = e.latlng;
        tempMarker = L.circleMarker([e.latlng.lat, e.latlng.lng], {color:'orange', radius:8, fillOpacity:0.5}).addTo(map);
        tempMarker.bindPopup("Чернова на замърсяване").openPopup();
    });

    // Добавяне на замърсяване
    document.getElementById('addPollutionBtn').onclick = function(){
        if(!tempLatLng){ alert("Кликнете на картата първо!"); return; }
        const type = document.getElementById('pollutionType').value;
        const desc = document.getElementById('description').value || "Няма описание";
        const file = document.getElementById('imageInput').files[0];

        function finalize(imageUrl=null){
            map.removeLayer(tempMarker); tempMarker=null;
            addPoint(tempLatLng.lat, tempLatLng.lng, type, desc, imageUrl);
            document.getElementById('description').value="";
            document.getElementById('imageInput').value="";
            tempLatLng=null;
        }

        if(file){
            const reader = new FileReader();
            reader.onload = e=>finalize(e.target.result);
            reader.readAsDataURL(file);
        } else finalize();
    };

    // Функция за добавяне на постоянна точка
    function addPoint(lat,lng,type,desc,imageUrl=null){
        const timestamp = Date.now();
        let popup = `<b>Тип:</b> ${type}<br><b>Описание:</b> ${desc}`;
        if(imageUrl) popup += `<br><img src="${imageUrl}" width="150"/>`;
        popup += `<br><button class="deleteBtn">Премахни</button>`;

        const marker = L.circleMarker([lat,lng], {color:colors[type], radius:8, fillOpacity:0.8}).addTo(map);
        marker.bindPopup(popup);

        pollutionPoints.push({lat,lng,type,description:desc,imageUrl,timestamp});
        localStorage.setItem("pollutionPoints", JSON.stringify(pollutionPoints));

        marker.on('popupopen', function(){
            const btn = document.querySelector(".deleteBtn");
            if(btn) btn.onclick = function(){
                map.removeLayer(marker);
                pollutionPoints = pollutionPoints.filter(p => !(p.lat===lat && p.lng===lng && p.timestamp===timestamp));
                localStorage.setItem("pollutionPoints", JSON.stringify(pollutionPoints));
            }
        });
    }

    // Затваряне на инструкциите
    document.getElementById("closeInstructions").onclick = function(){
        document.getElementById("instructions").style.display="none";
    }

    // Зареждане на съществуващите точки
    loadPoints();
});
