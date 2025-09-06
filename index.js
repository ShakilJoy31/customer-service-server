import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import {
  MongoClient,
  ObjectId,
  ServerApiVersion,
} from 'mongodb';

dotenv.config();
const app = express();
app.use(cors());
const port = 7000;
const nodeEnv = process.env.MONGO_URI;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const uri = nodeEnv;
console.log(uri);
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const connectWithRetry = async () => {
  try {
    await client.connect();
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err);
    setTimeout(connectWithRetry, 5000);
  }
};
connectWithRetry();

const authentication = client.db("customer").collection("consumers");
async function run() {
  try {
    await client.connect();clearImmediate
    await client.db("users").command({ ping: 1 });
    console.log("Database is connected successfully.");
  } finally {
  }
}
run().catch(console.dir);



app.put("/add-customer", async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  
  try {
    const user = req.body;
    
    // Since _id comes as a string from frontend, convert it to ObjectId
    const filter = { _id: new ObjectId(user._id) };
    
    // Remove _id from the update data to avoid modifying it
    const updateData = { ...user };
    delete updateData._id;
    
    const result = await authentication.updateOne(
      filter,
      { $set: updateData }
    );
    
    res.send(result);
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).send({ error: "Failed to update customer" });
  }
});




app.get("/get-customer", async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  
  try {
    const query = {};
    const customers = await authentication.find(query).toArray();
    
    // Convert ObjectId to string for frontend compatibility
    const result = customers.map(customer => ({
      ...customer,
      _id: customer._id.toString() // Convert ObjectId to string
    }));
    
    res.send(result);
  } catch (error) {
    console.error("Get error:", error);
    res.status(500).send({ error: "Failed to fetch customers" });
  }
});



app.listen(port, () => {
  console.log(`Task app listening on ${port}`);
});

app.get("/", (req, res) => {
  res.send("Customer service running successfully");
});