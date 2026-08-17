const getHealth = (req, res) => {
  res.status(200).json({ success: true, message: "Server is up and running" });
};

module.exports = { getHealth };
