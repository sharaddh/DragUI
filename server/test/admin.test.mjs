import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Component from "../models/Component.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { dashboard } from "../controllers/adminController.js";
import { getAll, update } from "../controllers/componentController.js";
import { unlockComponent } from "../controllers/componentLockController.js";

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; },
  };
}

test("dashboard fills missing signup months and uses registry status totals", async t => {
  for (const model of [User, Project, Component]) t.mock.method(model, "countDocuments", async () => 4);
  t.mock.method(Component,"find", () => ({sort(){return this;},limit(){return this;},select(){return [];}}));
  t.mock.method(Component,"aggregate", async pipeline => pipeline[0].$group._id ?
    [{_id:"draft",count:4}] : [{total:8}]);
  t.mock.method(User,"aggregate",async () => [{_id:new Date().toISOString().slice(0,7),count:3}]);
  const res = response();
  await dashboard({},res);
  assert.deepEqual(res.body.signups.map(row => row.value),[0,0,0,0,0,3]);
  assert.equal(res.body.statusCounts.draft,4);
  assert.equal(res.body.stats.downloads,8);
});

test("registry searches literal text, paginates and omits code", async t => {
  const capture = {};
  t.mock.method(Component, "find", filter => ({
    sort(value){capture.sort=value;return this;},
    skip(value){capture.skip=value;return this;},
    limit(value){capture.limit=value;return this;},
    select(value){capture.select=value;return this;},
    lean(){capture.filter=filter;return [];},
  }));
  t.mock.method(Component, "countDocuments", async filter => {capture.countFilter=filter;return 16;});
  const res = response();
  await getAll({query:{q:"Button [1]",status:"published",page:"2",limit:"12",summary:"1",sort:"name"}},res);
  assert.equal(res.body.pagination.pages,2);
  assert.equal(capture.skip,12);
  assert.equal(capture.sort.name,1);
  assert.equal(capture.filter.status,"published");
  assert.equal(capture.filter.$or[0].name.$regex,"Button \\[1\\]");
  assert.deepEqual(capture.filter,capture.countFilter);
  assert.doesNotMatch(capture.select,/code/);
});

test("another admin cannot overwrite an edit lock and the owner can release it",async t => {
  const owner = new mongoose.Types.ObjectId();
  const row = {lockedBy:owner,lockedAt:new Date(),save:async()=>{}};
  t.mock.method(Component,"findById",async()=>row);
  const res = response();
  await update({params:{id:"abc"},adminId:new mongoose.Types.ObjectId(),body:{}},res);
  assert.equal(res.statusCode,409);
  await unlockComponent({params:{id:"abc"},adminId:new mongoose.Types.ObjectId(owner.toString())},response());
  assert.equal(row.lockedBy,null);
});
