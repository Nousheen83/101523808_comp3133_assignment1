const User = require("../models/User");
const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

module.exports = {
  Query: {
    login: async (_, { username, email, password }) => {
      const user = await User.findOne({
        $or: [{ username }, { email }]
      });

      if (!user) throw new Error("User not found");

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) throw new Error("Invalid password");

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

      return { token, user };
    },

    getEmployees: async () => await Employee.find(),

    searchEmployeeById: async (_, { id }) =>
      await Employee.findById(id),

    searchEmployeeByDeptOrDesig: async (_, args) =>
      await Employee.find(args)
  },

  Mutation: {
    signup: async (_, { username, email, password }) => {
      const hashed = await bcrypt.hash(password, 10);
      const user = await User.create({
        username,
        email,
        password: hashed
      });
      return user;
    },

    addEmployee: async (_, args) => {
      return await Employee.create(args);
    },

    updateEmployee: async (_, { id, ...rest }) => {
      return await Employee.findByIdAndUpdate(
        id,
        { ...rest, updated_at: Date.now() },
        { new: true }
      );
    },

    deleteEmployee: async (_, { id }) => {
      await Employee.findByIdAndDelete(id);
      return "Employee Deleted Successfully";
    }
  }
};