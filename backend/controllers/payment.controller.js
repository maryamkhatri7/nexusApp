const Transaction = require('../models/Transaction.model');
const User = require('../models/User.model');

const getUserBalance = async (userId) => {
  const sent = await Transaction.find({ user: userId, status: 'completed' });
  let balance = 0;
  for (const tx of sent) {
    if (tx.type === 'deposit') balance += tx.amount;
    else balance -= tx.amount;
  }
  const received = await Transaction.find({ recipient: userId, type: 'transfer', status: 'completed' });
  for (const tx of received) balance += tx.amount;
  return Math.max(parseFloat(balance.toFixed(2)), 0);
};

exports.deposit = async (req, res) => {
  try {
    const amount = parseFloat(req.body.amount);
    if (!amount || amount < 1 || amount > 1000000)
      return res.status(400).json({ success: false, message: 'Amount must be $1 – $1,000,000' });

    const transaction = await Transaction.create({
      user: req.user._id, type: 'deposit', amount,
      currency: 'usd', status: 'completed',
      description: `Deposit of $${amount.toLocaleString()}`,
    });
    const balance = await getUserBalance(req.user._id);
    res.json({ success: true, transaction, balance });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.withdraw = async (req, res) => {
  try {
    const amount = parseFloat(req.body.amount);
    if (!amount || amount < 1)
      return res.status(400).json({ success: false, message: 'Enter a valid amount' });

    const balance = await getUserBalance(req.user._id);
    if (amount > balance)
      return res.status(400).json({ success: false, message: `Insufficient balance. Available: $${balance.toLocaleString()}` });

    const transaction = await Transaction.create({
      user: req.user._id, type: 'withdrawal', amount,
      currency: 'usd', status: 'completed',
      description: `Withdrawal of $${amount.toLocaleString()}`,
    });
    const newBalance = await getUserBalance(req.user._id);
    res.json({ success: true, transaction, balance: newBalance });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.transfer = async (req, res) => {
  try {
    const amount = parseFloat(req.body.amount);
    const { recipientId, description } = req.body;
    if (!amount || amount < 1)
      return res.status(400).json({ success: false, message: 'Enter a valid amount' });
    if (!recipientId)
      return res.status(400).json({ success: false, message: 'Select a recipient' });
    if (recipientId === req.user._id.toString())
      return res.status(400).json({ success: false, message: 'Cannot transfer to yourself' });

    const balance = await getUserBalance(req.user._id);
    if (amount > balance)
      return res.status(400).json({ success: false, message: `Insufficient balance. Available: $${balance.toLocaleString()}` });

    const recipient = await User.findById(recipientId);
    if (!recipient) return res.status(404).json({ success: false, message: 'Recipient not found' });

    const transaction = await Transaction.create({
      user: req.user._id, type: 'transfer', amount,
      currency: 'usd', status: 'completed',
      recipient: recipientId,
      description: description || `Transfer to ${recipient.name}`,
    });
    await transaction.populate('user recipient', 'name email');
    const newBalance = await getUserBalance(req.user._id);
    res.json({ success: true, transaction, balance: newBalance });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getTransactionHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [{ user: req.user._id }, { recipient: req.user._id }]
    }).populate('user recipient', 'name email avatar').sort({ createdAt: -1 });
    const balance = await getUserBalance(req.user._id);
    res.json({ success: true, transactions, total: transactions.length, balance });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getBalance = async (req, res) => {
  try {
    const balance = await getUserBalance(req.user._id);
    res.json({ success: true, balance });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
