import express from 'express';
import passport from 'passport';
import cors from 'cors';
import session from 'express-session';
import morgan from 'morgan';
import LocalStrategy from "passport-local";
import FeedbackDAO from './dao/dao-feedback.mjs';

const feedbackDAO = new FeedbackDAO();

const app = new express();
const port = 3001;

app.use(express.json());
app.use(passport.initialize());
app.use(morgan('dev'));

const corsOptions = {
  origin: 'http://localhost:5173',
  credentials: true
};
app.use(cors(corsOptions));

passport.use(new LocalStrategy(function (username, password, callback){
  userDao.getUserByCredentials(username, password)
      .then(user => {
        if (user.error === 'Wrong username') {
          return callback(null, false, 'Wrong username');
        }
        if (user.error === 'Wrong password') {
          return callback(null, false, 'Wrong password');
        }
          return callback(null, user);
      })
      .catch(err => callback(err));
  }
));

passport.serializeUser((user,callback) => {
  callback(null, user.id);
})

passport.deserializeUser((id,callback) => {
  userDao.getUserById(id)
      .then(user => {
          callback(null, user);
      })
      .catch(err => callback(err));
});

app.use(session({
  secret: "This is a secrete information used to initialize the session!",
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.authenticate("session"));

const isLoggedIn = (req, res, next) => {
  if(req.isAuthenticated()){
    return next();
  }
  return res.status(401).json({error: "Not authorized"});
}

//Feedback API
app.get('/api/feedback', isLoggedIn,
    async(req, res) => {
        try{
            const feedback = await feedbackDAO.getFeedback();
            res.status(200).json(feedback);
        }catch(err){
            res.status(503).json({error: "Database error"})
        }
    }
);

app.get('/api/feedback/:id', isLoggedIn,
    async(req,res) => {
        const iduser = req.params.id;
        try{
            const feedback = await feedbackDAO.getFeedbackByUserId(iduser);
            res.status(200).json(feedback);
        }catch(err){
            res.status(503).json({error: "Database error"});
        }
    }
);

app.get('/api/lastfeedback/:id', isLoggedIn,
    async(req,res) => {
        const iduser = req.params.id;
        try{
            const feedback = await feedbackDAO.getLastFeedbackByUserId(iduser);
            res.status(200).json(feedback);
        }catch(err){
            res.status(503).json({error: "Database error"});
        }
    }
);

app.post('/api/feedback', isLoggedIn,
    async(req,res) => {
        const {iduser, q1, q2, q3, q4, q5} = req.body;
        try{
            const feedback = await feedbackDAO.createFeedback(iduser, q1, q2, q3, q4, q5);
            res.status(200).json(feedback);
        }catch(err){
            res.status(503).json({error: "Database error"})
        }
    }
)