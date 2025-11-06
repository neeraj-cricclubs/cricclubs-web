export const get1SecondTimeoutFetchSignal = ({ seconds }: { seconds: number } = { seconds: 1 }) => {
    let abortHeaders: any = {};

    if (!global.otherMeta.isConnected) {
        let controller = new AbortController();
        setTimeout(() => controller.abort(), seconds * 1000);

        abortHeaders = {
            signal: controller.signal,
        }
    }

    return abortHeaders;
}
