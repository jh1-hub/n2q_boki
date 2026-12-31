import React from 'react';

interface Props {
  resetKey: string;
  onGoHome: () => void;
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class ViewErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div className="max-w-md mx-auto py-12 px-4 text-center space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            画面の読み込みに失敗しました
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            アプリの更新や一時的な通信エラーが起きた可能性があります。ホームへ戻るか、再読み込みしてください。
          </p>
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onGoHome();
              }}
              className="flex-1 min-h-[42px] rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              ホームへ戻る
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="flex-1 min-h-[42px] rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-violet-900 transition-colors"
            >
              再読み込み
            </button>
          </div>
        </div>
      </div>
    );
  }
}
