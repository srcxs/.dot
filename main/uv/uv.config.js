self.__uv$config = {
    prefix: '/service/',
    bare: '/bare/',
    encodeUrl: Ultraviolet.codec.xor.encode,
    decodeUrl: Ultraviolet.codec.xor.decode,
    handler: '/main/uv/uv.handler.js',
    bundle: '/main/uv/uv.bundle.js',
    config: '/main/uv/uv.config.js',
    index: '/main/uv/uv.index.js',
    sw: '/main/uv/uv.sw.js',
};