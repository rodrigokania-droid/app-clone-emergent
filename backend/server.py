from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext
from passlib.hash import bcrypt
import hashlib

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security setup
SECRET_KEY = "estoquenow_secret_key_2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    company: str
    avatar: str = ""
    plan: str = "Básico"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    company: str

class UserLogin(BaseModel):
    email: str
    password: str

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str
    description: str
    quantity: int
    available: int
    price: float
    image: str = ""
    qr_code: str = ""
    dimensions: str = ""
    status: str = "available"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ProductCreate(BaseModel):
    name: str
    category: str
    description: str
    quantity: int
    price: float
    image: str = ""
    dimensions: str = ""

class Client(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    address: str
    total_orders: int = 0
    last_order: Optional[datetime] = None
    status: str = "active"
    notes: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ClientCreate(BaseModel):
    name: str
    email: str
    phone: str
    address: str
    notes: str = ""

class OrderItem(BaseModel):
    product_id: str
    name: str
    quantity: int
    price: float

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_id: str
    client_id: str
    client_name: str
    date: datetime = Field(default_factory=datetime.utcnow)
    delivery_date: datetime
    return_date: datetime
    status: str = "pending"
    total: float
    items: List[OrderItem]
    payment_status: str = "pending"
    payment_method: str = ""
    notes: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class OrderCreate(BaseModel):
    client_id: str
    delivery_date: datetime
    return_date: datetime
    items: List[OrderItem]
    payment_method: str = ""
    notes: str = ""

class DashboardStats(BaseModel):
    total_products: int
    available_products: int
    total_clients: int
    active_orders: int
    today_deliveries: int
    today_returns: int
    monthly_revenue: float
    pending_payments: float

# Utility functions
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# Initialize default data
async def initialize_data():
    # Check if default user exists
    existing_user = await db.users.find_one({"email": "contato@decoracaofestas.com"}, {"_id": 0})
    if not existing_user:
        # Create default user
        hashed_password = get_password_hash("rjkania1543")
        default_user = {
            "id": str(uuid.uuid4()),
            "name": "João Silva",
            "email": "contato@decoracaofestas.com",
            "password": hashed_password,
            "company": "Decoração Festas",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "plan": "Profissional",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        await db.users.insert_one(default_user)
        
        # Create sample products
        sample_products = [
            {
                "id": str(uuid.uuid4()),
                "name": "Mesa Redonda Branca",
                "category": "Mobiliário",
                "description": "Mesa redonda para 8 pessoas, cor branca",
                "quantity": 15,
                "available": 12,
                "price": 45.00,
                "image": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
                "qr_code": "QR001",
                "dimensions": "1.5m diâmetro",
                "status": "available",
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Cadeira Tiffany Dourada",
                "category": "Mobiliário",
                "description": "Cadeira modelo Tiffany na cor dourada",
                "quantity": 50,
                "available": 35,
                "price": 12.00,
                "image": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
                "qr_code": "QR002",
                "dimensions": "45cm x 45cm x 90cm",
                "status": "available",
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Toalha de Mesa Rosa",
                "category": "Decoração",
                "description": "Toalha de mesa em tecido rosa para mesa redonda",
                "quantity": 25,
                "available": 18,
                "price": 25.00,
                "image": "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop",
                "qr_code": "QR003",
                "dimensions": "2.5m diâmetro",
                "status": "available",
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
        ]
        await db.products.insert_many(sample_products)
        
        # Create sample clients
        sample_clients = [
            {
                "id": str(uuid.uuid4()),
                "name": "Maria Santos",
                "email": "maria@email.com",
                "phone": "(11) 99999-1111",
                "address": "Rua das Flores, 123 - São Paulo/SP",
                "total_orders": 5,
                "last_order": datetime.utcnow() - timedelta(days=10),
                "status": "active",
                "notes": "Cliente VIP",
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Carlos Oliveira",
                "email": "carlos@email.com",
                "phone": "(11) 88888-2222",
                "address": "Av. Principal, 456 - São Paulo/SP",
                "total_orders": 2,
                "last_order": datetime.utcnow() - timedelta(days=5),
                "status": "active",
                "notes": "Prefere entrega",
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
        ]
        await db.clients.insert_many(sample_clients)

# Auth routes
@api_router.post("/auth/login")
async def login(user_credentials: UserLogin):
    user = await db.users.find_one({"email": user_credentials.email}, {"_id": 0})
    if not user or not verify_password(user_credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["email"]}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "company": user["company"],
            "avatar": user["avatar"],
            "plan": user["plan"]
        }
    }

@api_router.post("/auth/qr-login")
async def qr_login():
    # Mock QR login - in real implementation this would validate QR token
    user = await db.users.find_one({"email": "contato@decoracaofestas.com"}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["email"]}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "company": user["company"],
            "avatar": user["avatar"],
            "plan": user["plan"],
            "loginMethod": "qr"
        }
    }

@api_router.get("/auth/me")
async def get_current_user_info(current_user = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "name": current_user["name"],
        "email": current_user["email"],
        "company": current_user["company"],
        "avatar": current_user["avatar"],
        "plan": current_user["plan"]
    }

# Products routes
@api_router.get("/products", response_model=List[Product])
async def get_products(current_user = Depends(get_current_user)):
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    return products

@api_router.get("/products/{product_id}")
async def get_product(product_id: str, current_user = Depends(get_current_user)):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate, current_user = Depends(get_current_user)):
    product_dict = product.dict()
    product_dict["available"] = product_dict["quantity"]
    product_dict["qr_code"] = f"QR{str(uuid.uuid4())[:8].upper()}"
    
    product_obj = Product(**product_dict)
    
    await db.products.insert_one(product_obj.dict())
    return product_obj

# Clients routes
@api_router.get("/clients", response_model=List[Client])
async def get_clients(current_user = Depends(get_current_user)):
    clients = await db.clients.find({}, {"_id": 0}).to_list(1000)
    return clients

@api_router.get("/clients/{client_id}")
async def get_client(client_id: str, current_user = Depends(get_current_user)):
    client = await db.clients.find_one({"id": client_id}, {"_id": 0})
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return client

@api_router.post("/clients", response_model=Client)
async def create_client(client: ClientCreate, current_user = Depends(get_current_user)):
    client_dict = client.dict()
    client_obj = Client(**client_dict)
    
    await db.clients.insert_one(client_obj.dict())
    return client_obj

# Orders routes
@api_router.get("/orders", response_model=List[Order])
async def get_orders(current_user = Depends(get_current_user)):
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    return orders

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str, current_user = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate, current_user = Depends(get_current_user)):
    # Get client info
    client = await db.clients.find_one({"id": order.client_id}, {"_id": 0})
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    
    # Calculate total
    total = sum(item.quantity * item.price for item in order.items)
    
    # Generate order ID
    order_count = await db.orders.count_documents({})
    order_id = f"{order_count + 1:03d}"
    
    order_dict = order.dict()
    order_obj = Order(
        **order_dict,
        order_id=order_id,
        client_name=client["name"],
        total=total
    )
    
    await db.orders.insert_one(order_obj.dict())
    return order_obj

# Dashboard routes
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user = Depends(get_current_user)):
    # Get counts
    total_products = await db.products.count_documents({})
    available_products = await db.products.count_documents({"available": {"$gt": 0}})
    total_clients = await db.clients.count_documents({})
    active_orders = await db.orders.count_documents({"status": {"$in": ["pending", "confirmed", "delivered"]}})
    
    # Calculate today's deliveries and returns
    today = datetime.utcnow().date()
    today_deliveries = await db.orders.count_documents({
        "delivery_date": {
            "$gte": datetime.combine(today, datetime.min.time()),
            "$lt": datetime.combine(today, datetime.max.time())
        }
    })
    today_returns = await db.orders.count_documents({
        "return_date": {
            "$gte": datetime.combine(today, datetime.min.time()),
            "$lt": datetime.combine(today, datetime.max.time())
        }
    })
    
    # Calculate monthly revenue
    current_month_start = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    monthly_revenue_result = await db.orders.aggregate([
        {"$match": {
            "created_at": {"$gte": current_month_start},
            "payment_status": "paid"
        }},
        {"$group": {"_id": None, "total": {"$sum": "$total"}}}
    ]).to_list(1)
    monthly_revenue = monthly_revenue_result[0]["total"] if monthly_revenue_result else 0
    
    # Calculate pending payments
    pending_payments_result = await db.orders.aggregate([
        {"$match": {"payment_status": "pending"}},
        {"$group": {"_id": None, "total": {"$sum": "$total"}}}
    ]).to_list(1)
    pending_payments = pending_payments_result[0]["total"] if pending_payments_result else 0
    
    return DashboardStats(
        total_products=total_products,
        available_products=available_products,
        total_clients=total_clients,
        active_orders=active_orders,
        today_deliveries=today_deliveries,
        today_returns=today_returns,
        monthly_revenue=monthly_revenue,
        pending_payments=pending_payments
    )

@api_router.get("/dashboard/recent-orders")
async def get_recent_orders(current_user = Depends(get_current_user)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)
    return orders

# Financial routes
@api_router.get("/financial/summary")
async def get_financial_summary(current_user = Depends(get_current_user)):
    # Get all paid orders
    paid_orders = await db.orders.find({"payment_status": "paid"}, {"_id": 0}).to_list(1000)
    
    total_revenue = sum(order["total"] for order in paid_orders)
    total_orders = len(paid_orders)
    avg_order_value = total_revenue / total_orders if total_orders > 0 else 0
    
    # Calculate monthly revenue
    current_month = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    monthly_orders = [order for order in paid_orders if datetime.fromisoformat(order["created_at"].replace("Z", "+00:00")) >= current_month]
    monthly_revenue = sum(order["total"] for order in monthly_orders)
    
    return {
        "total_revenue": total_revenue,
        "monthly_revenue": monthly_revenue,
        "total_orders": total_orders,
        "avg_order_value": avg_order_value,
        "monthly_orders": len(monthly_orders)
    }

@api_router.get("/financial/transactions")
async def get_financial_transactions(current_user = Depends(get_current_user)):
    # Get orders and create transaction records
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    
    transactions = []
    for order in orders:
        if order["payment_status"] == "paid":
            transactions.append({
                "id": f"income_{order['id']}",
                "type": "income",
                "description": f"Pedido #{order['order_id']} - {order['client_name']}",
                "amount": order["total"],
                "date": order["created_at"],
                "method": order.get("payment_method", "pix"),
                "status": "completed"
            })
    
    return transactions

@api_router.post("/financial/transactions")
async def create_transaction(
    transaction: dict,
    current_user = Depends(get_current_user)
):
    transaction["id"] = str(uuid.uuid4())
    transaction["created_at"] = datetime.utcnow()
    
    # Create a copy for insertion 
    transaction_to_insert = transaction.copy()
    await db.transactions.insert_one(transaction_to_insert)
    
    # Return the original transaction (without MongoDB ObjectId)
    return transaction

# Products routes updates
@api_router.put("/products/{product_id}")
async def update_product(
    product_id: str, 
    product_update: dict, 
    current_user = Depends(get_current_user)
):
    product_update["updated_at"] = datetime.utcnow()
    
    result = await db.products.update_one(
        {"id": product_id}, 
        {"$set": product_update}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    updated_product = await db.products.find_one({"id": product_id}, {"_id": 0})
    return updated_product

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, current_user = Depends(get_current_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

# Clients routes updates
@api_router.put("/clients/{client_id}")
async def update_client(
    client_id: str, 
    client_update: dict, 
    current_user = Depends(get_current_user)
):
    client_update["updated_at"] = datetime.utcnow()
    
    result = await db.clients.update_one(
        {"id": client_id}, 
        {"$set": client_update}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Client not found")
    
    updated_client = await db.clients.find_one({"id": client_id}, {"_id": 0})
    return updated_client

@api_router.delete("/clients/{client_id}")
async def delete_client(client_id: str, current_user = Depends(get_current_user)):
    result = await db.clients.delete_one({"id": client_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Client not found")
    return {"message": "Client deleted successfully"}

# Orders routes updates
@api_router.put("/orders/{order_id}")
async def update_order(
    order_id: str, 
    order_update: dict, 
    current_user = Depends(get_current_user)
):
    order_update["updated_at"] = datetime.utcnow()
    
    result = await db.orders.update_one(
        {"id": order_id}, 
        {"$set": order_update}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    updated_order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    return updated_order

@api_router.delete("/orders/{order_id}")
async def delete_order(order_id: str, current_user = Depends(get_current_user)):
    result = await db.orders.delete_one({"id": order_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order deleted successfully"}

@api_router.put("/orders/{order_id}/status")
async def update_order_status(
    order_id: str, 
    status_data: dict, 
    current_user = Depends(get_current_user)
):
    result = await db.orders.update_one(
        {"id": order_id}, 
        {"$set": {"status": status_data["status"], "updated_at": datetime.utcnow()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    return {"message": "Order status updated successfully"}

# Reports routes
@api_router.get("/reports/overview")
async def get_overview_report(current_user = Depends(get_current_user)):
    # Get counts
    total_products = await db.products.count_documents({})
    total_clients = await db.clients.count_documents({})
    total_orders = await db.orders.count_documents({})
    
    # Get orders for calculations
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    total_revenue = sum(order["total"] for order in orders if order["payment_status"] == "paid")
    avg_order_value = total_revenue / len(orders) if len(orders) > 0 else 0
    
    return {
        "total_products": total_products,
        "total_clients": total_clients,
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "avg_order_value": avg_order_value
    }
@api_router.get("/dashboard/events")
async def get_dashboard_events(current_user = Depends(get_current_user)):
    # Get upcoming deliveries and returns
    today = datetime.utcnow()
    next_week = today + timedelta(days=7)
    
    orders = await db.orders.find({
        "$or": [
            {"delivery_date": {"$gte": today, "$lte": next_week}},
            {"return_date": {"$gte": today, "$lte": next_week}}
        ]
    }, {"_id": 0}).to_list(100)
    
    events = []
    for order in orders:
        # Delivery event
        if order["delivery_date"] >= today:
            events.append({
                "id": f"delivery_{order['id']}",
                "title": f"Entrega - {order['client_name']}",
                "date": order["delivery_date"].strftime("%Y-%m-%d"),
                "time": order["delivery_date"].strftime("%H:%M"),
                "type": "delivery",
                "order_id": order["order_id"]
            })
        
        # Return event
        if order["return_date"] >= today:
            events.append({
                "id": f"return_{order['id']}",
                "title": f"Devolução - {order['client_name']}",
                "date": order["return_date"].strftime("%Y-%m-%d"),
                "time": order["return_date"].strftime("%H:%M"),
                "type": "return",
                "order_id": order["order_id"]
            })
    
    # Sort events by date
    events.sort(key=lambda x: x["date"])
    
    return events

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[
        "http://localhost:3000",
        "https://inventory-app-ios.preview.emergentagent.com",
        "https://*.preview.emergentagent.com",
        "https://*.emergentagent.com"
    ],
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    await initialize_data()
    logger.info("EstoqueNow backend started successfully")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()