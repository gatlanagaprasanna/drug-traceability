require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { ethers } = require('ethers');
const cors=require('cors');
console.log("server started");
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI).then(()=> console.log("MongoDB Connected")).catch(err => console.log(err));
// Connect to Hardhat Localhost
const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Import your deployed contract ABI and address
// Import the JSON file
const contractJSON = require('./abi/DrugTraceability.json');

// Pick only the ABI array from the JSON
const contractABI = contractJSON.abi;

// Contract address from .env
const contractAddress = process.env.CONTRACT_ADDRESS;

// Initialize contract with signer
const contract = new ethers.Contract(contractAddress, contractABI, signer);

// Simple test route
app.get('/', async (req, res) => {
    res.send('Backend is working!');
});

app.post("/addDrug", async(req, res)=>{ try{
    const {name, manufacturer, batchNumber, owner }= req.body;
    const tx= await contract.addDrug(name, manufacturer, batchNumber, owner);
    await tx.wait();
    res.json({message: "Drug added to blockchain" , txHash: tx.hash});
}catch(error){
    console.error(error);
    res.status(500).json({error: "Error adding drug"});

}
});

/*app.get("/drug/:id", async(req, res)=>{
    try{
        const drugId= req.params.id;
        const drug= await contract.getDrug(drugId);
        res.json({
            name: drug.name,
            manufacturer: drug.manufacturer,
            batchNumber: drug.batchNumber,
            owner: drug.owner

        });
    }catch(error){
        console.error(error);
        res.status(500).json({error: "Error fetching drug"});
    }
    
});*/

app.get("/test", (req, res)=> {
    res.send("api working");
});
  app.get("/drug/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    console.log("drug id received:", id);
    const drug = await contract.getDrug(id);
    console.log("blockchain response:", drug);
    res.json({
  id: drug[0].toString(),
  name: drug[1],
  manufacturer: drug[2],
  batchNumber: drug[3],
  owner: drug[4],
  history: drug[5],
  timestamp: drug[6].toString()
});
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching drug");
  }
});

app.get("/count", async (req, res) => {
  try {
    const count = await contract.drugCount();
    res.send("Drug count: " + count.toString());
  } catch (err) {
    console.error(err);
    res.send("Error reading count");
  }
});
app.post("/transferDrug", async (req, res) => {
  try {

    const { id, newOwner } = req.body;

    const tx = await contract.transferDrug(id, newOwner);
    await tx.wait();

    res.json({
      message: "Drug ownership transferred",
      txHash: tx.hash
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error transferring drug");
  }
});
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));