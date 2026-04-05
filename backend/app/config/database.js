const mongoose = require('mongoose');

mongoose.connect('mongodb://ems:12092004@ac-irxhtue-shard-00-00.vmm713f.mongodb.net:27017,ac-irxhtue-shard-00-01.vmm713f.mongodb.net:27017,ac-irxhtue-shard-00-02.vmm713f.mongodb.net:27017/?ssl=true&replicaSet=atlas-63h0ru-shard-0&authSource=admin&appName=Cluster0');

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

module.exports = mongoose;
