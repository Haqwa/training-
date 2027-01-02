/** Reads the files described in docs/FORMAT.md. */
export class Asset {
    header;
    bytes;
    start;
    constructor(header, bytes, start = 0) {
        this.header = header;
        this.bytes = bytes;
        this.start = start;
    }
    has(key) {
        return key in this.header.layout;
    }
    array(key, Type) {
        const span = this.header.layout[key];
        if (!span)
            throw new Error(`Missing section "${key}"`);
        const [offset, size] = span;
        const from = this.start + offset;
        if (offset < 0 || from + size > this.bytes.byteLength || size % Type.BYTES_PER_ELEMENT) {
            throw new Error(`Damaged section "${key}"`);
        }
        return new Type(this.bytes, from, size / Type.BYTES_PER_ELEMENT);
    }
    floats(key) {
        return this.array(key, Float32Array);
    }
}
/** A clip is one file: "TTF1", the payload offset, a JSON header, the payload. */
export function readClip(bytes) {
    const view = new DataView(bytes);
    if (bytes.byteLength < 16 || view.getUint32(0) !== 0x54544631)
        throw new Error('Not a TTF1 clip');
    const start = view.getUint32(4, true);
    if (start < 16 || start % 16 || start >= bytes.byteLength)
        throw new Error('Damaged TTF1 clip');
    const header = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 8, start - 8)));
    return new Asset(header, bytes, start);
}
/** Reads the packs made by tools/pack.py: many small files in a few big ones. */
export class Library {
    base;
    packs = new Map();
    shared = new Map();
    /** Called with the bytes received and expected while packs download. */
    onProgress = null;
    busy = new Map();
    /** `bases` is one data folder, or several that add to each other. The first has the skins. */
    constructor(bases) {
        const all = [bases].flat();
        this.base = all[0];
        this.index = Promise.all(all.map(async (base) => {
            const r = await fetch(`${base}/index.json`);
            if (!r.ok) throw new Error(`${r.status} for index.json`);
            const index = await r.json();
            return { ...index, from: Object.fromEntries(Object.keys(index.sizes).map((name) => [name, base])) };
        })).then((list) => ({
            exercises: list.flatMap((i) => i.exercises),
            ...Object.fromEntries(['files', 'heads', 'sizes', 'from'].map((k) => [k, Object.assign({}, ...list.map((i) => i[k]))])),
        }));
    }
    pack(name, size) {
        let bytes = this.packs.get(name);
        if (!bytes) {
            bytes = this.download(name, size);
            bytes.catch(() => this.packs.delete(name));
            this.packs.set(name, bytes);
            // Clips are large: keep only the last few packs of them.
            const clips = [...this.packs.keys()].filter((k) => k.includes('clips-'));
            if (clips.length > 8) this.packs.delete(clips[0]);
        }
        return bytes;
    }
    async download(name, size) {
        const seen = { got: 0, size };
        this.busy.set(name, seen);
        this.report();
        try {
            const response = await fetch(`${(await this.index).from[name]}/${name}.bin`);
            if (!response.ok) throw new Error(`${response.status} for ${name}`);
            const all = new Uint8Array(size);
            const reader = response.body.getReader();
            for (;;) {
                const { done, value } = await reader.read();
                if (done) break;
                if (seen.got + value.length > size) throw new Error(`Damaged pack ${name}`);
                all.set(value, seen.got);
                seen.got += value.length;
                this.report();
            }
            if (seen.got !== size) throw new Error(`Damaged pack ${name}`);
            return all.buffer;
        } finally {
            this.busy.delete(name);
            this.report();
        }
    }
    report() {
        let got = 0, size = 0;
        for (const b of this.busy.values()) { got += b.got; size += b.size; }
        this.onProgress?.(got, size);
    }
    async file(path) {
        const { files, sizes } = await this.index;
        const [name, from, length] = files[path];
        return (await this.pack(name, sizes[name])).slice(from, from + length);
    }
    async clip(id, sex) {
        return readClip(await this.file(`clips/${id}-${sex}.bin`));
    }
    rig(name) {
        return this.pair(`rigs/${name}`);
    }
    equipment(name) {
        return this.pair(`equipment/${name}`);
    }
    skin(sex) {
        return `${this.base}/${sex}.jpg`;
    }
    pair(path) {
        let asset = this.shared.get(path);
        if (!asset) {
            asset = Promise.all([this.index, this.file(`${path}.bin`)]).then(([{ heads }, bytes]) => new Asset(heads[path], bytes));
            // A failed download may be tried again.
            asset.catch(() => this.shared.delete(path));
            this.shared.set(path, asset);
        }
        return asset;
    }
}
