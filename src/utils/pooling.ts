export class Pool<T extends { active: boolean }> {
  private readonly items: T[] = [];
  private readonly createItem: () => T;

  constructor(createItem: () => T, count: number) {
    this.createItem = createItem;
    for (let i = 0; i < count; i += 1) this.items.push(createItem());
  }

  acquire(): T {
    const existing = this.items.find((item) => !item.active);
    if (existing) return existing;
    const created = this.createItem();
    this.items.push(created);
    return created;
  }

  all(): readonly T[] {
    return this.items;
  }
}
