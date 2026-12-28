require('dotenv').config();

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

const {User} = require("./model/userModel");

const {HoldingsModel} = require('./model/HoldingsModel');
const {PositionsModel} = require('./model/PositionsModel');
const  {OrdersModel} = require('./model/OrdersModel');
const authMiddleware = require("./middleware/authMiddleware");
const nodemailer = require("nodemailer");
const PasswordReset = require("./model/PasswordReset");
const crypto = require("crypto");



const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;


const app = express();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
transporter.verify((error, success) =>{
  if(error){
    console.log("Email connection failed:", error);
  }
  else{
    console.log("Email server is ready to send messages!");
  }
});

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
// app.get('/addHoldings', async(req, res) =>{
//     let tempHoldings =  [
//   {
//     name: "BHARTIARTL",
//     qty: 2,
//     avg: 538.05,
//     price: 541.15,
//     net: "+0.58%",
//     day: "+2.99%",
//   },
//   {
//     name: "HDFCBANK",
//     qty: 2,
//     avg: 1383.4,
//     price: 1522.35,
//     net: "+10.04%",
//     day: "+0.11%",
//   },
//   {
//     name: "HINDUNILVR",
//     qty: 1,
//     avg: 2335.85,
//     price: 2417.4,
//     net: "+3.49%",
//     day: "+0.21%",
//   },
//   {
//     name: "INFY",
//     qty: 1,
//     avg: 1350.5,
//     price: 1555.45,
//     net: "+15.18%",
//     day: "-1.60%",
//     isLoss: true,
//   },
//   {
//     name: "ITC",
//     qty: 5,
//     avg: 202.0,
//     price: 207.9,
//     net: "+2.92%",
//     day: "+0.80%",
//   },
//   {
//     name: "KPITTECH",
//     qty: 5,
//     avg: 250.3,
//     price: 266.45,
//     net: "+6.45%",
//     day: "+3.54%",
//   },
//   {
//     name: "M&M",
//     qty: 2,
//     avg: 809.9,
//     price: 779.8,
//     net: "-3.72%",
//     day: "-0.01%",
//     isLoss: true,
//   },
//   {
//     name: "RELIANCE",
//     qty: 1,
//     avg: 2193.7,
//     price: 2112.4,
//     net: "-3.71%",
//     day: "+1.44%",
//   },
//   {
//     name: "SBIN",
//     qty: 4,
//     avg: 324.35,
//     price: 430.2,
//     net: "+32.63%",
//     day: "-0.34%",
//     isLoss: true,
//   },
//   {
//     name: "SGBMAY29",
//     qty: 2,
//     avg: 4727.0,
//     price: 4719.0,
//     net: "-0.17%",
//     day: "+0.15%",
//   },
//   {
//     name: "TATAPOWER",
//     qty: 5,
//     avg: 104.2,
//     price: 124.15,
//     net: "+19.15%",
//     day: "-0.24%",
//     isLoss: true,
//   },
//   {
//     name: "TCS",
//     qty: 1,
//     avg: 3041.7,
//     price: 3194.8,
//     net: "+5.03%",
//     day: "-0.25%",
//     isLoss: true,
//   },
//   {
//     name: "WIPRO",
//     qty: 4,
//     avg: 489.3,
//     price: 577.75,
//     net: "+18.08%",
//     day: "+0.32%",
//   },
// ];

// tempHoldings.forEach((item) =>{
//     let newHolding = new HoldingsModel({
//         name: item.name,
//         qty: item.qty,
//         avg: item.avg,
//         price: item.price,
//         net: item.net,
//         day: item.day,
//     });
//     newHolding.save();
// })
// res.send("Done!");
// })

// app.get("/addPositions", async(req, res) =>{
//     let tempPositions =  [
//   {
//     product: "CNC",
//     name: "EVEREADY",
//     qty: 2,
//     avg: 316.27,
//     price: 312.35,
//     net: "+0.58%",
//     day: "-1.24%",
//     isLoss: true,
//   },
//   {
//     product: "CNC",
//     name: "JUBLFOOD",
//     qty: 1,
//     avg: 3124.75,
//     price: 3082.65,
//     net: "+10.04%",
//     day: "-1.35%",
//     isLoss: true,
//   },
// ];
// tempPositions.forEach((item) =>{
//     let newPosition = new PositionsModel({
//          product: item.product,
//          name: item.name,
//          qty: item.qty,
//          avg: item.avg,
//          price: item.price,
//          net: item.net,
//          day: item.day,
//          isLoss: item.isLoss,
//     })
//     newPosition.save();
// })
// res.send("Done!");
// })

app.post("/login", async(req, res) =>{
  try{
    const {email, password} = req.body || {};

    if(!email || !password){
      return res.status(400).json({
        message: "Email and Password both are required"
      });
    }
    //Find user by email
    const user = await User.findOne({email});

    if(!user){
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }
    // compare entered password with hashed password

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );
    if(!isPasswordCorrect){
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }
    const token = jwt.sign(
      {id: user._id},
      process.env.JWT_SECRET,
      {expiresIn: "2h"} 
    );
    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 2 * 60 * 60 * 1000
    });
    res.json({
      message: "Login successful"
    });
  }
  catch(error){
     console.error("Login error:", error);
     res.status(500).json({
      message: "Internal server error"
     });
  }
});



app.post("/logout", (req, res) =>{
  res.clearCookie("token", {
    httpOnly: true,
    secure: false,
    sameSite: "lax"
  });
  res.json({
    message: "Logout successfully"
  });
});

app.post("/signup", async(req, res) => {
  try{
    const {username, email, password} = req.body || {};
    
    if(!username || !email || !password){
      return res.status(400).json({
        message: "All fields are required"
      });
    }
    if(password.length < 8){
      return res.status(400).json({
        message: "Password must be at least 8 character long"
      });
    }
    // check if it already exists
    const existingUser = await User.findOne({
      $or: [{username}, {email}]
    });
    if(existingUser){
      return res.status(409).json({
        message: "Username or email already exists"
      });
    }
    //Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });
    await newUser.save();

    res.status(201).json({
      message: "User registered successfully"
    });
  }
  catch(error){
    console.error("Signup error:", error);
    res.status(500).json({
      message: "Internal server error"
    });
  }
});

app.post("/forgot-password", async(req, res) =>{
  try{
    const {email} = req.body || {};

    if(!email){
      return res.status(400).json({
        message: "Email is required"
      });
    }
    const user = await User.findOne({email});

    if(!user){
      return res.json({
        message: "If email is registered, an OTP will be sent."
      });
    }

    //Generate a 6 digit otp
    const otp = crypto.randomInt(100000, 1000000).toString();
    // Hash the otp before saving it
    const hashedOTP = await bcrypt.hash(otp, 10);

    //Delete any previous OTP for this email
    await PasswordReset.deleteMany({email});

    //save the new OTP record
    const resetRecord = new PasswordReset({
      email,
      otp: hashedOTP,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });
    await resetRecord.save();

    //sent OTP through Gmail
    // Send OTP through Gmail
try {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Zerodha Clone - Password Reset OTP",
    text: `Your password reset OTP is ${otp}. It is valid for 5 minutes.`
  });
  } catch (emailError) {
    await PasswordReset.deleteOne({ email });

    throw emailError;
  }
 }
 catch(error){
      console.log("Forgot Password error: ", error);
      res.status(500).json({
        message: "Internal server error"
      });
    }
});


    app.post("/verify-otp", async(req,res) =>{
      try{
        const {email, otp} = req.body || {};
        if(!email || !otp){
          return res.status(400).json({
            message: "Email and OTP are required"
          })
        }
        const resetRecord = await PasswordReset.findOne({email});
        
        if(!resetRecord){
            return res.status(400).json({
            message: "Invalid or expired OTP"
            });
        }
        if(resetRecord.otpVerified){
          return res.status(400).json({
            message: "OTP has already been used"
          });
        }
        if(resetRecord.expiresAt < new Date()){
          await PasswordReset.deleteOne({email});

          return res.status(400).json({
            message: "OTP has expired. Please request a new one."
          });
        }
        const isOTPValid = await bcrypt.compare(
          otp,
          resetRecord.otp
        );
        if(!isOTPValid){
         resetRecord.attempts += 1;
         if(resetRecord.attempts >= 5){
          await PasswordReset.deleteOne({email});

          return res.status(400).json({
            message: "Too many incorrect attempts. Please request a new OTP."
          });
         }
         await resetRecord.save();
         
         return res.status(400).json({
          message: "Invalid OTP"
         });
        }
        // Generate a secure reset token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash the reset token
        const hashedResetToken = crypto
           .createHash("sha256")
           .update(resetToken)
           .digest("hex");

           resetRecord.resetTokenHash = hashedResetToken;
           resetRecord.resetTokenExpiresAt = new Date(
            Date.now() + 10 * 60 * 1000
           );
           resetRecord.otpVerified = true;

           await resetRecord.save();
           return res.json({
            message: "OTP verified successfully",
            resetToken
           })
      }
      catch(error){
        console.log("Verify OTP error:", error);
        res.status(500).json({
          message: "Internal server error"
        });
      }
    });
    
app.post("/reset-password", async(req, res) =>{
  try{
    const {email, resetToken, newPassword} = req.body || {};

    if(!email || !resetToken || !newPassword){
      return res.status(400).json({
        message: "Email, reset token and new Password are required"
      });
    }
    if(newPassword.length < 8){
      return res.status(400).json({
        message: "Password must be at least 8 character long"
      });
    }
    const resetRecord = await PasswordReset.findOne({email});

    if(!resetRecord){
        return res.status(400).json({
          message: "Invalid or expired reset request"
        });
    }

    if(!resetRecord.resetTokenExpiresAt || 
      resetRecord.resetTokenExpiresAt < new Date()){

        await PasswordReset.deleteOne({email});

        return res.status(400).json({
          message: "Reset token has expired. Please verify OTP again."
        });
      }

      const hashedResetToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

      if(hashedResetToken !== resetRecord.resetTokenHash){
        return res.status(400).json({
          message: "Invalid reset token"
        });
      }

      const user = await User.findOne({email});

      if(!user){
        return res.status(404).json({
          message: "User not found"
        });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 12);
      user.password = hashedPassword;
      await user.save();

      await PasswordReset.deleteOne({email});

      return res.json({
        message: "Password reset successfully. Please login with your new password."
      })
  }
  catch(error){
    console.log("Reset Password error:", error);
    res.status(500).json({
      message: "Internal server error"
    });
  }
});
    
    
app.get('/allHoldings', authMiddleware, async(req, res) =>{
  let allHoldings = await HoldingsModel.find({userId: req.user.id});
  res.json(allHoldings);
});

app.get('/allPositions', authMiddleware, async(req, res) =>{
  let allPositions = await PositionsModel.find({userId: req.user.id});
  res.json(allPositions);
});

app.post('/newOrder',authMiddleware, async(req, res) =>{
  try{
   let newOrder = new OrdersModel({
    name: req.body.name,
    qty: req.body.qty,
    price:req.body.price,
    mode: req.body.mode,
    userId: req.user.id
   });

  await newOrder.save();

  res.status(201).json({
    message: "Order saved successfully"
  });
  }
  catch(error){
    console.error("Order error:", error);
    res.status(500).json({
      message: "Internal server error"
    });
  }
});

app.get("/allOrders", authMiddleware, async(req, res) =>{
  try{
    const allOrders = await OrdersModel.find({
      userId: req.user.id
    });
    res.json(allOrders);
  }
  catch(error){
    console.error("Fetch order error: ", error);
    res.status(500).json({
      message: "Internal server error"
    });
  }
});

app.get("/order/:id", authMiddleware, async(req, res) =>{
  try{
    const order = await OrdersModel.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if(!order){
      return res.status(404).json({
        message: "Order not found"
      });
    }
    res.json(order);
  }
  catch(error){
    console.error("Fetch order error:", error);
    res.status(500).json({
      message: "Internal server error"
    });
  }
});


app.get("/me", authMiddleware, (req, res) => {
  res.status(200).json({
    loggedIn: true,
    userId: req.user.id
  });
});

app.listen(PORT, () =>{
    console.log("App started!");
    mongoose.connect(uri);
    console.log("DB connected!");
});
