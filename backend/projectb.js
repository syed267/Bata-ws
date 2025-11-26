const express=require("express")
const cors=require("cors")
const jwt=require('jsonwebtoken');
const  bcrypt=require('bcryptjs');

const app=express()
const port=7500

app.use(cors())
app.use(express.json())


const users = [];  

const secretKey = 'your-secret-key';

app.post('/register',async(req,res)=>{
    const {username,password}=req.body;
    const hashedPassword= await bcrypt.hash(password,10);

    users.push({username,password:hashedPassword});
    res.sendStatus(201);
    console.log("User registered Successfully")
})     

// Login route
app.post('/login',async(req,res)=>{
    const {username,password}=req.body;
    const userfound=users.find((us)=>us.username===username)
    if(userfound){
       const isValiduser=await bcrypt.compare(password,userfound.password,);
       if(isValiduser){
            const token=await jwt.sign({username},secretKey,{expiresIn:'1hr'})
            res.json({ token });
            console.log("login Successfully");
       }else{
            res.status(401).json({message:'Invalid Credential,since Password Does not match'})
       }
 
    }else{
      res.status(401).json({message:'Invalid Credential,since User Not Found,SignUp to Login plz'})
    }
})
 

const { MongoClient, ServerApiVersion,ObjectId } = require('mongodb');
const uri = "mongodb+srv://ssyedsaadainnazeeb:mWyBHcUy01dbQHwv@cluster0.hvon5qu.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const shoescollection=client.db("bata").collection("shoes")

    app.post("/upload",async(req,res)=>{
      const data=req.body;
      const result=await shoescollection.insertOne(data)
      res.send(result)
    })
    
     app.get("/get",async(req,res)=>{
      const result= shoescollection.find();
      const resusultinarray=await result.toArray()
      res.send(resusultinarray)
    })

    app.get("/getbyid/:id",async(req,res)=>{
      const id=req.params.id
      const objectid={_id:new ObjectId(id)}
      const result=await shoescollection.findOne(objectid)
      res.send(result)
    })

     app.delete("/an/:id",async(req,res)=>{
      const id=req.params.id
      const objectid={_id:new ObjectId(id)}
      const result=await shoescollection.deleteOne(objectid)
      res.send(result)
    })

    app.patch("/edit/:id",async(req,res)=>{  
      const id =req.params.id;
      const objectid={_id:new ObjectId(id)}
      const data=req.body
      const updatedata={
        $set:{
          ...data
        }
      }
      const options={upsert:true}
      const result=shoescollection.updateOne(objectid,updatedata,options)
      res.send(result)
    })
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);



app.listen(port,()=>{
    console.log("Connected to port 7500")
})