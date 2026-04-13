import { config } from "./config.js";

// Object Pooling..?
let entityPool = {
  rididBodies: [],
};
let nextEntityId = 1;

class Entity {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.id = nextEntityId++;
    this._entityDataIndex = -1;
  }
}

class RigidBody extends Entity {
  constructor(x, y, width, height) {
    super(x, y, width, height);
  }
  tick() {
    this.gravity();
  }
  gravity() {
    this.y -= 1;
  }
}

class EntityData {
  constructor(size) {
    this.size = size; // Max entities
    this.arrSize = size * 3; // 3 indexes per entity

    this.entityBuf = new Uint32Array(this.arrSize);

    /* 0 id:    0000 0000 0000 0000 0000 0000 0000 0000
     * 1 x:     0000 0000 0000 0000
     *   y:     0000 0000 0000 0000
     * 2 width: 0000 0000 0000 0000
     *   height 0000 0000 0000 0000
     */

    this.entityMap = new Map();
    this._freeIndex = 0;
    this._resultsPool = [];
  }
  addEntity(entity) {
    const id = entity.id & 0xffffffff;
    const pos = ((entity.x & 0xffff) << 16) | (entity.y & 0xffff);
    const size = ((entity.width & 0xffff) << 16) | (entity.height & 0xffff);
    entity._entityDataIndex = this._freeIndex;
    this.entityBuf[this._freeIndex++] = id;
    this.entityBuf[this._freeIndex++] = pos;
    this.entityBuf[this._freeIndex++] = size;
    this.entityMap.set(id, entity);
  }
  removeEntity(entity) {
    const index = entity._entityDataIndex;
    this.entityBuf[index] = 0;
    this.entityBuf[index + 1] = 0;
    this.entityBuf[index + 2] = 0;
    entity._entityDataIndex = 0;
    this.entityMap.delete(entity.id);
  }
  _unpackEntity(index) {
    this._resultsPool.length = 0;
    this._resultsPool.push(
      this.entityBuf[index] & 0xffffffff, // id
      (this.entityBuf[index + 1] >> 16) & 0xffff, // x
      this.entityBuf[index + 1] & 0xffff, // y
      (this.entityBuf[index + 2] >> 16) & 0xffff, // width
      this.entityBuf[index + 2] & 0xffff, // height
    );
    return this._resultsPool;
  }
  _compress() {
    const newArr = new Uint32Array(this.arrSize);
    let newFreeIndex = 0;
    for (let i = 0; i < this.freeIndex; i += 3) {
      if (this.entityBuf[i] === 0) {
        // 0th id should only be present for deletions
        continue;
      }
      newArr[i] = this.entityBuf[i];
      newArr[i + 1] = this.entityBuf[i + 1];
      newArr[i + 2] = this.entityBuff[i + 2];
      newFreeIndex += 3;
    }
    this.freeIndex = newFreeIndex;
    this.entityPos = newArr;
  }
}
function isIntersecting(box1, box2) {
  return (
    box1.x <= box2.x + box2.w &&
    box1.x + box1.w >= box2.x &&
    box1.y <= box2.y + box2.h &&
    box1.y + box1.h >= box2.y
  );
}
function getPushVec(box1, box2) {
  return { x: (box1.x - box2.x) * 0.5, y: (box1.y - box2.y) * 0.5 };
}

let entityData = new EntityData(config.maxEntities);

window.RigidBody = RigidBody;
window.entityData = entityData;

export {};
