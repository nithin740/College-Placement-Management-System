const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const store = require('./inMemoryStore');

// Enable In-Memory Query Interceptor on Mongoose Models when disconnected
const attachMemoryFallback = () => {
  store.initSeed();

  const patchModel = (Model, collName) => {
    // Save original methods
    const origFind = Model.find.bind(Model);
    const origFindOne = Model.findOne.bind(Model);
    const origFindById = Model.findById.bind(Model);
    const origCreate = Model.create.bind(Model);
    const origCount = Model.countDocuments.bind(Model);
    const origFindByIdAndUpdate = Model.findByIdAndUpdate.bind(Model);
    const origFindByIdAndDelete = Model.findByIdAndDelete.bind(Model);
    const origDeleteMany = Model.deleteMany.bind(Model);
    const origUpdateMany = Model.updateMany.bind(Model);
    const origAggregate = Model.aggregate.bind(Model);

    // Chainable Query Helper for In-Memory Operations
    class MemoryQuery {
      constructor(data) {
        this.data = Array.isArray(data) ? [...data] : data ? { ...data } : null;
      }

      select(fields) {
        return this;
      }

      sort(sortObj) {
        if (Array.isArray(this.data) && sortObj) {
          const key = Object.keys(sortObj)[0];
          const dir = sortObj[key];
          this.data.sort((a, b) => {
            if (a[key] < b[key]) return dir === 1 ? -1 : 1;
            if (a[key] > b[key]) return dir === 1 ? 1 : -1;
            return 0;
          });
        }
        return this;
      }

      limit(n) {
        if (Array.isArray(this.data)) {
          this.data = this.data.slice(0, n);
        }
        return this;
      }

      populate(pathOrObj) {
        if (!this.data) return this;
        const doPopulate = (item) => {
          if (!item) return item;
          const copy = { ...item };
          if (copy.toObject) copy.toObject = () => ({ ...copy });
          else copy.toObject = () => copy;

          // Populate userId -> User
          if (copy.userId && typeof copy.userId === 'string') {
            copy.userId = store.collections.users.find((u) => u._id === copy.userId) || copy.userId;
          }
          // Populate recruiterId -> User
          if (copy.recruiterId && typeof copy.recruiterId === 'string') {
            copy.recruiterId = store.collections.users.find((u) => u._id === copy.recruiterId) || copy.recruiterId;
          }
          // Populate companyId -> Company
          if (copy.companyId && typeof copy.companyId === 'string') {
            copy.companyId = store.collections.companies.find((c) => c._id === copy.companyId) || copy.companyId;
          }
          // Populate studentId -> Student (and populate Student.userId)
          if (copy.studentId && typeof copy.studentId === 'string') {
            const stu = store.collections.students.find((s) => s._id === copy.studentId);
            if (stu) {
              const stuCopy = { ...stu };
              if (typeof stuCopy.userId === 'string') {
                stuCopy.userId = store.collections.users.find((u) => u._id === stuCopy.userId) || stuCopy.userId;
              }
              copy.studentId = stuCopy;
            }
          }
          // Populate jobId -> Job (and populate Job.companyId)
          if (copy.jobId && typeof copy.jobId === 'string') {
            const j = store.collections.jobs.find((job) => job._id === copy.jobId);
            if (j) {
              const jCopy = { ...j };
              if (typeof jCopy.companyId === 'string') {
                jCopy.companyId = store.collections.companies.find((c) => c._id === jCopy.companyId) || jCopy.companyId;
              }
              copy.jobId = jCopy;
            }
          }
          // Populate applicationId -> Application
          if (copy.applicationId && typeof copy.applicationId === 'string') {
            const app = store.collections.applications.find((a) => a._id === copy.applicationId);
            if (app) {
              const appCopy = { ...app };
              if (typeof appCopy.studentId === 'string') {
                const stu = store.collections.students.find((s) => s._id === appCopy.studentId);
                if (stu) {
                  const sCopy = { ...stu };
                  sCopy.userId = store.collections.users.find((u) => u._id === sCopy.userId) || sCopy.userId;
                  appCopy.studentId = sCopy;
                }
              }
              if (typeof appCopy.jobId === 'string') {
                const j = store.collections.jobs.find((job) => job._id === appCopy.jobId);
                if (j) {
                  const jCopy = { ...j };
                  jCopy.companyId = store.collections.companies.find((c) => c._id === jCopy.companyId) || jCopy.companyId;
                  appCopy.jobId = jCopy;
                }
              }
              copy.applicationId = appCopy;
            }
          }

          return copy;
        };

        if (Array.isArray(this.data)) {
          this.data = this.data.map(doPopulate);
        } else {
          this.data = doPopulate(this.data);
        }
        return this;
      }

      then(resolve, reject) {
        return Promise.resolve(this.data).then(resolve, reject);
      }
    }

    const matchesQuery = (item, query) => {
      if (!query || Object.keys(query).length === 0) return true;
      for (const [k, v] of Object.entries(query)) {
        const itemVal = item[k] && item[k]._id ? item[k]._id : item[k];
        const queryVal = v && v._id ? v._id : v;

        if (queryVal && typeof queryVal === 'object') {
          if (queryVal.$in && Array.isArray(queryVal.$in)) {
            if (!queryVal.$in.map(String).includes(String(itemVal))) return false;
          } else if (queryVal.$gte !== undefined) {
            if (Number(itemVal) < Number(queryVal.$gte)) return false;
          } else if (queryVal.$gt !== undefined) {
            if (Number(itemVal) <= Number(queryVal.$gt)) return false;
          } else if (queryVal.$regex) {
            const reg = new RegExp(queryVal.$regex, queryVal.$options || 'i');
            if (!reg.test(String(itemVal))) return false;
          }
        } else if (String(itemVal) !== String(queryVal)) {
          return false;
        }
      }
      return true;
    };

    Model.find = (query) => {
      if (mongoose.connection.readyState === 1) return origFind(query);
      const list = (store.collections[collName] || []).filter((item) => matchesQuery(item, query));
      return new MemoryQuery(list.map((item) => ({ ...item, toObject: () => ({ ...item }) })));
    };

    Model.findOne = (query) => {
      if (mongoose.connection.readyState === 1) return origFindOne(query);
      const item = (store.collections[collName] || []).find((it) => matchesQuery(it, query));
      return new MemoryQuery(item ? { ...item, toObject: () => ({ ...item }), save: async function() { return this; } } : null);
    };

    Model.findById = (id) => {
      if (mongoose.connection.readyState === 1) return origFindById(id);
      const item = (store.collections[collName] || []).find((it) => String(it._id) === String(id));
      return new MemoryQuery(item ? { ...item, toObject: () => ({ ...item }), save: async function() { return this; } } : null);
    };

    Model.create = async (doc) => {
      if (mongoose.connection.readyState === 1) return origCreate(doc);
      const newDoc = {
        _id: store.generateId(),
        ...doc,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      if (collName === 'users') {
        newDoc.isActive = doc.isActive !== undefined ? doc.isActive : true;
        newDoc.password = bcrypt.hashSync(doc.password || 'Student@123', 10);
        newDoc.matchPassword = async function (p) {
          return bcrypt.compare(p, this.password);
        };
      }
      newDoc.toObject = () => ({ ...newDoc });
      newDoc.save = async function() {
        const idx = store.collections[collName].findIndex((x) => x._id === this._id);
        if (idx >= 0) store.collections[collName][idx] = { ...this };
        return this;
      };

      store.collections[collName].push(newDoc);
      return newDoc;
    };

    Model.countDocuments = async (query) => {
      if (mongoose.connection.readyState === 1) return origCount(query);
      return (store.collections[collName] || []).filter((item) => matchesQuery(item, query)).length;
    };

    Model.findByIdAndUpdate = (id, update, options) => {
      if (mongoose.connection.readyState === 1) return origFindByIdAndUpdate(id, update, options);
      const idx = (store.collections[collName] || []).findIndex((it) => String(it._id) === String(id));
      if (idx === -1) return new MemoryQuery(null);
      store.collections[collName][idx] = { ...store.collections[collName][idx], ...update };
      const updated = store.collections[collName][idx];
      return new MemoryQuery({ ...updated, toObject: () => ({ ...updated }), save: async function () { return this; } });
    };

    Model.findOneAndUpdate = (query, update, options) => {
      if (mongoose.connection.readyState === 1) return origFindOneAndUpdate(query, update, options);
      const idx = (store.collections[collName] || []).findIndex((it) => matchesQuery(it, query));
      if (idx === -1) return new MemoryQuery(null);
      store.collections[collName][idx] = { ...store.collections[collName][idx], ...update };
      const updated = store.collections[collName][idx];
      return new MemoryQuery({ ...updated, toObject: () => ({ ...updated }), save: async function () { return this; } });
    };

    Model.findByIdAndDelete = (id) => {
      if (mongoose.connection.readyState === 1) return origFindByIdAndDelete(id);
      const idx = (store.collections[collName] || []).findIndex((it) => String(it._id) === String(id));
      if (idx !== -1) {
        const [deleted] = store.collections[collName].splice(idx, 1);
        return new MemoryQuery(deleted);
      }
      return new MemoryQuery(null);
    };

    Model.deleteMany = async (query) => {
      if (mongoose.connection.readyState === 1) return origDeleteMany(query);
      if (!query || Object.keys(query).length === 0) {
        store.collections[collName] = [];
        return { deletedCount: 0 };
      }
      store.collections[collName] = store.collections[collName].filter((it) => !matchesQuery(it, query));
      return { deletedCount: 1 };
    };

    Model.updateMany = async (query, update) => {
      if (mongoose.connection.readyState === 1) return origUpdateMany(query, update);
      store.collections[collName].forEach((item) => {
        if (matchesQuery(item, query)) {
          Object.assign(item, update);
        }
      });
      return { modifiedCount: 1 };
    };

    Model.aggregate = async (pipeline) => {
      if (mongoose.connection.readyState === 1) return origAggregate(pipeline);
      // Funnel aggregation mock
      const items = store.collections[collName] || [];
      const map = {};
      items.forEach((it) => {
        map[it.status] = (map[it.status] || 0) + 1;
      });
      return Object.entries(map).map(([k, v]) => ({ _id: k, count: v }));
    };
  };

  // Patch all models
  try {
    const User = require('../models/User');
    const Student = require('../models/Student');
    const Company = require('../models/Company');
    const Job = require('../models/Job');
    const Application = require('../models/Application');
    const Interview = require('../models/Interview');
    const Notification = require('../models/Notification');

    patchModel(User, 'users');
    patchModel(Student, 'students');
    patchModel(Company, 'companies');
    patchModel(Job, 'jobs');
    patchModel(Application, 'applications');
    patchModel(Interview, 'interviews');
    patchModel(Notification, 'notifications');
    console.log('[In-Memory Adapter]: Active and serving API requests with seeded demo dataset.');
  } catch (err) {
    console.error('Error attaching memory models:', err.message);
  }
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/placement_management';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`[MongoDB Connected]: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.warn(`[MongoDB Standalone Notice]: Local MongoDB server not detected (${error.message}).`);
    console.log('[In-Memory Storage]: Activating high-performance in-memory datastore adapter with full seed data...');
    attachMemoryFallback();
  }
};

module.exports = connectDB;
