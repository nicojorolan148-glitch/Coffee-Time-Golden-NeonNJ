const SHEETDB_ENDPOINT = "https://sheetdb.io/api/v1/zin5ll3ed0de1";


function idFor(name) {
  return name.replace(/[^\w]/g, '').trim();
}


function showCategory(category, e) {
  document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
  e.target.classList.add('active');
  document.querySelectorAll('.item').forEach(item => {
    item.style.display = item.classList.contains(category) ? 'block' : 'none';
  });
}


function selectProduct(name) {
  document.getElementById("product").value = name;
  document.getElementById("selectedProductLabel").innerText = `Selected: ${name}`;
}


async function confirmOrder() {
  const product = document.getElementById("product").value.trim();
  const quantity = parseInt(document.getElementById("quantity").value, 10);
  const method = document.getElementById("method").value;

  if (!product || !quantity || quantity <= 0) {
    alert("Please enter a valid product and quantity.");
    return;
  }

 
  const response = await fetch(`${SHEETDB_ENDPOINT}/search?ProductName=${encodeURIComponent(product)}`);
  const data = await response.json();

  if (!data.length || !data[0].Stock) {
    alert("Product not found or stock missing.");
    return;
  }

  const currentStock = parseInt(data[0].Stock, 10);
  const updatedStock = currentStock - quantity;

  if (updatedStock < 0) {
    alert(`❌ Not enough stock. Only ${currentStock} left.`);
    return;
  }

  
  await fetch(`${SHEETDB_ENDPOINT}/ProductName/${encodeURIComponent(product)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: { Stock: updatedStock.toString() } })
  });

  
  document.getElementById("result").innerText =
    `✅ Ordered ${quantity} ${product}(s) via ${method}. Remaining stock: ${updatedStock}`;

  
  const popup = document.getElementById("popup");
  popup.style.display = "block";
  setTimeout(() => { popup.style.display = "none"; }, 2000);

  
  const stockLabel = document.getElementById("stock-" + idFor(product));
  if (stockLabel) stockLabel.innerText = "Stock: " + updatedStock;

 
  if (updatedStock === 0) {
    const itemCard = document.getElementById("item-" + idFor(product));
    if (itemCard) {
      itemCard.style.pointerEvents = "none";
      const soldOutBadge = document.createElement("div");
      soldOutBadge.className = "soldout";
      soldOutBadge.innerText = "SOLD OUT";
      itemCard.appendChild(soldOutBadge);
    }
  }
}


window.onload = () => {
  const products = [
    "Vanilla Cloud Cappuccino",
    "Tiramisu Cupcake",
    "Sourdough",
    "Japanese Soufflé Pancakes"
  ];
  products.forEach(async (product) => {
    const response = await fetch(`${SHEETDB_ENDPOINT}/search?ProductName=${encodeURIComponent(product)}`);
    const data = await response.json();
    const stockLabel = document.getElementById("stock-" + idFor(product));
    if (stockLabel) {
      if (data.length && data[0].Stock) {
        stockLabel.innerText = "Stock: " + data[0].Stock;
        if (parseInt(data[0].Stock, 10) === 0) {
          const itemCard = document.getElementById("item-" + idFor(product));
          if (itemCard) {
            itemCard.style.pointerEvents = "none";
            const soldOutBadge = document.createElement("div");
            soldOutBadge.className = "soldout";
            soldOutBadge.innerText = "SOLD OUT";
            itemCard.appendChild(soldOutBadge);
          }
        }
      } else {
        stockLabel.innerText = "Stock: N/A";
      }
    }
  });
};

document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("mousemove", e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width/2;
    const y = e.clientY - rect.top - rect.height/2;
    card.style.setProperty('--tiltX', `${x/25}deg`);
    card.style.setProperty('--tiltY', `${-y/25}deg`);
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateY(0deg) rotateX(0deg)";
  });
});


function createParticle() {
  const p = document.createElement("div");
  p.classList.add("particle");
  p.style.left = Math.random() * window.innerWidth + "px";
  p.style.top = window.innerHeight + "px";
  p.style.animationDuration = 2 + Math.random() * 4 + "s";
  document.getElementById("particles").appendChild(p);

  setTimeout(() => p.remove(), 6000);
}
setInterval(createParticle, 150);


let themeMode = 0;
document.getElementById("theme-toggle").addEventListener("click", () => {
  themeMode = (themeMode + 1) % 3;

  document.body.classList.remove("theme-dark", "theme-cream");

  if (themeMode === 1) {
    document.body.classList.add("theme-dark");
  } else if (themeMode === 2) {
    document.body.classList.add("theme-cream");
  }
});


function showReceipt(product, quantity, method, remaining) {
  const now = new Date().toLocaleString();
  document.getElementById("receipt-content").innerHTML = `
    <p><b>Product:</b> ${product}</p>
    <p><b>Quantity:</b> ${quantity}</p>
    <p><b>Payment:</b> ${method}</p>
    <p><b>Remaining Stock:</b> ${remaining}</p>
    <p><b>Date:</b> ${now}</p>
  `;

  document.getElementById("receipt-modal").style.display = "block";
}

document.getElementById("close-modal").onclick = () => {
  document.getElementById("receipt-modal").style.display = "none";
};


const originalConfirmOrder = confirmOrder;

confirmOrder = async function () {
  const quantity = parseInt(document.getElementById('quantity').value, 10);

  await originalConfirmOrder(); 

  if (selectedProduct && selectedMethod && quantity > 0) {
    showReceipt(selectedProduct, quantity, selectedMethod, "Updated in sheet");
  }
};
