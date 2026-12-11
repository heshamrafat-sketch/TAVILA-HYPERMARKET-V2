import React, {
  Component,
  type ErrorInfo,
  type ReactNode,
} from 'react';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    padding: '24px',
    background: '#fffaf6',
    color: '#252525',
    fontFamily: "'Alexandria', sans-serif",
    direction: 'rtl',
    textAlign: 'center',
  },
  panel: {
    width: '100%',
    maxWidth: '520px',
    padding: '32px 24px',
    border: '1px solid #f1e5dc',
    borderRadius: '20px',
    background: '#ffffff',
    boxShadow: '0 8px 25px rgba(80, 45, 20, 0.07)',
  },
  brand: {
    margin: '0 0 8px',
    color: '#14532d',
    fontSize: '30px',
    fontWeight: 800,
    letterSpacing: '1px',
  },
  accent: {
    width: '58px',
    height: '4px',
    margin: '0 auto 22px',
    borderRadius: '999px',
    background: '#f97316',
  },
  title: {
    margin: '0 0 12px',
    color: '#14532d',
    fontSize: '20px',
    fontWeight: 800,
    lineHeight: 1.6,
  },
  description: {
    margin: '0 0 22px',
    color: '#777777',
    fontSize: '14px',
    lineHeight: 1.9,
  },
  error: {
    margin: '0 0 22px',
    padding: '12px',
    border: '1px solid #f1c7c7',
    borderRadius: '10px',
    background: '#fff5f5',
    color: '#991b1b',
    fontSize: '13px',
    lineHeight: 1.7,
    direction: 'ltr',
    textAlign: 'left',
    overflowWrap: 'anywhere',
  },
  button: {
    minHeight: '46px',
    padding: '10px 24px',
    border: 0,
    borderRadius: '12px',
    background: '#f97316',
    color: '#ffffff',
    font: 'inherit',
    fontSize: '14px',
    fontWeight: 800,
    cursor: 'pointer',
  },
  english: {
    display: 'block',
    marginTop: '18px',
    color: '#777777',
    fontSize: '12px',
    lineHeight: 1.7,
    direction: 'ltr',
  },
};

export default class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        typeof error?.message === 'string'
          ? error.message.slice(0, 300)
          : 'Unknown rendering error',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[TAVILA] Application rendering error:', error, errorInfo);
    // لو الخطأ سببه ملف جافاسكربت اتشال في نشر جديد، بنجرب تحديث واحد بس
    // بدل ما نعرض شاشة خطأ على العميل.
    const message = String(error?.message || '');
    if (!/dynamically imported module|Importing a module script failed|Loading chunk/i.test(message)) {
      return;
    }
    try {
      if (sessionStorage.getItem('tavila-chunk-reload-once') === '1') return;
      sessionStorage.setItem('tavila-chunk-reload-once', '1');
    } catch {
      return;
    }
    window.location.reload();
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main style={styles.page} role="alert" aria-live="assertive">
          <section style={styles.panel} aria-labelledby="tavila-error-title">
            <p style={styles.brand}>TAVILA</p>
            <div style={styles.accent} aria-hidden="true" />

            <h1 id="tavila-error-title" style={styles.title}>
              حدث خطأ غير متوقع أثناء تشغيل الصفحة
            </h1>

            <p style={styles.description}>
              ظهرت مشكلة أثناء تشغيل الموقع. أرسل رسالة الخطأ التالية إلى الدعم
              الفني.
            </p>

            <p style={styles.error}>
              {this.state.errorMessage || 'تعذر تحديد تفاصيل الخطأ.'}
            </p>

            <button
              type="button"
              onClick={this.handleReload}
              style={styles.button}
            >
              إعادة تحميل الصفحة
            </button>

            <span style={styles.english}>
              Something went wrong while displaying this page. Reload the page
              and try again.
            </span>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

