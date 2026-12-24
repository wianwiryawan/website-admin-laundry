import express, { Request, Response, Application } from 'express';
import cors from 'cors';
import authLoginRoutes from './src/api/auth/login/route';
import userRoutes from './src/api/users/route';
import laundryRoutes from './src/api/laundry-services/route';
import perfumesRoutes from './src/api/perfumes/route';
import transactionRoutes from './src/api/transactions/route';
import customerRoutes from './src/api/customers/route';
import { requireStaff } from './src/lib/auth';

const app: Application = express();

app.use(cors({
  origin: [
    'http://localhost:3001',
    /^http:\/\/(10\.\d+|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+:3001$/,
  ],
  credentials: true,
}));

app.use(express.json());

app.get('/ping', (req: Request, res: Response) => {
  res.send({ message: 'Pong!' });
});

app.get('/api', (req: Request, res: Response) => {
  res.send({ message: 'Hello from Express!' });
});

// Mount the auth login routes
app.use('/api/auth/login', authLoginRoutes);

// Mount the users routes
app.use('/api/users', requireStaff, userRoutes);

// Mount the laundry routes
app.use('/api/laundry-services', requireStaff, laundryRoutes);

// Mount the perfume routes
app.use('/api/perfumes', requireStaff, perfumesRoutes);

// Mount the transaction routes
app.use('/api/transactions', requireStaff, transactionRoutes);

// Mount the customer routes
app.use('/api/customers', requireStaff, customerRoutes);

const PORT = process.env.NODE_PORT || 3002;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));