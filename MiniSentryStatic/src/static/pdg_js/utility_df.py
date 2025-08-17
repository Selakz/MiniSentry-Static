import sys
import timeit
import logging
import signal
import traceback
import psutil
import os
import threading

from loguru import logger

sys.setrecursionlimit(100000)

TEST = False

if TEST:
    PDG_EXCEPT = True
    LIMIT_SIZE = 10000
    LIMIT_RETRAVERSE = 1
    LIMIT_LOOP = 5
    DISPLAY_VAR = True
    CHECK_JSON = True
    NUM_WORKERS = 1
else:
    PDG_EXCEPT = False
    LIMIT_SIZE = 10000
    LIMIT_RETRAVERSE = 1
    LIMIT_LOOP = 1
    DISPLAY_VAR = False
    CHECK_JSON = False
    NUM_WORKERS = 1


class UpperThresholdFilter(logging.Filter):
    def __init__(self, threshold, *args, **kwargs):
        self._threshold = threshold
        super(UpperThresholdFilter, self).__init__(*args, **kwargs)

    def filter(self, rec):
        return rec.levelno <= self._threshold


logging.basicConfig(format='%(levelname)s: %(filename)s: %(message)s', level=logging.CRITICAL)


def micro_benchmark(message, elapsed_time):
    logging.info('%s %s%s', message, str(elapsed_time), 's')
    logger.info('CURRENT STATE %s %s%s' % (message, str(elapsed_time), 's'))
    return timeit.default_timer()


class Timeout:
    class Timeout(Exception):
        pass

    def __init__(self, sec):
        self.sec = sec
        self.timer = None

    def _raise_timeout(self):
        raise Timeout.Timeout()

    def __enter__(self):
        self.timer = threading.Timer(self.sec, self._raise_timeout)
        self.timer.start()

    def __exit__(self, *args):
        if self.timer:
            self.timer.cancel()


def limit_memory(maxsize):
    """ Monitor and raise an alert if memory usage exceeds maxsize (in bytes) """
    process = psutil.Process(os.getpid())
    memory_info = process.memory_info()
    if memory_info.rss > maxsize:
        print(f"Memory usage exceeded {maxsize} bytes. Current usage: {memory_info.rss}")
        raise MemoryError("Memory limit exceeded.")
